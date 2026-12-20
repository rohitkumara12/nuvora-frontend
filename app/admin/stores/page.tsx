import { Suspense, cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Search, Store, X } from "lucide-react";
import { requireRole, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { formatCityName } from "@/lib/format";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { StoreFormDialog } from "@/components/admin/stores/store-form-dialog";
import { DeleteStoreDialog } from "@/components/admin/stores/delete-store-dialog";
import { MainStoreBadge, StoreStatusBadge } from "@/components/admin/stores/store-badges";
import type { AdminStore, CityOption } from "@/types/store";

export const metadata: Metadata = { title: "Toko" };

const PAGE_SIZE = 10;
const STATUSES = ["active", "inactive"] as const;
type Status = (typeof STATUSES)[number];

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  search: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(STATUSES).optional().catch(undefined),
});

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    search: firstParam(params.search) || undefined,
    status: firstParam(params.status) || undefined,
  });
}

// Pilihan kota untuk dialog tambah & edit; cache() agar backend hanya dipanggil sekali per request.
const getCities = cache(async () => {
  const { data } = await serverFetch<{ data: CityOption[] }>("/admin/stores/cities");
  return data;
});

export default function StoresPage({ searchParams }: PageProps<"/admin/stores">) {
  return (
    <>
      <PageHeader
        title="Toko"
        description="Kelola toko/gudang, lokasi, dan radius layanannya."
        actions={
          <Suspense fallback={null}>
            <CreateStoreButton />
          </Suspense>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <StoreList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CreateStoreButton() {
  await requireRole(["SUPER_ADMIN"]);
  return <StoreFormDialog mode="create" cities={await getCities()} />;
}

async function StoreList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  // Halaman khusus Super Admin. Store admin yang membuka URL ini langsung mendapat 403.
  await requireRole(["SUPER_ADMIN"]);
  const params = await searchParams;
  const filters = parseFilters(params);

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.search) query.set("search", filters.search);
  if (filters.status) query.set("status", filters.status);

  const [{ items, meta }, cities] = await Promise.all([
    serverFetch<Paginated<AdminStore>>(`/admin/stores?${query}`),
    getCities(),
  ]);

  // ?page= melebihi jumlah halaman (mis. setelah menghapus toko terakhir di halaman ini) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/stores", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = Boolean(filters.search || filters.status);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <StoresFilter search={filters.search} status={filters.status} />

      {items.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <>
          {/* Mobile: kartu */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((s) => (
              <li key={s.id} className="p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="mr-1 font-medium">{s.name}</p>
                  {s.isMain && <MainStoreBadge />}
                  <StoreStatusBadge isActive={s.isActive} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatCityName(s.city)} · {s.maxDistanceKm} km · {s.adminCount} admin
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{s.addressLine}</p>
                <div className="mt-3 flex gap-2">
                  <StoreFormDialog mode="edit" cities={cities} store={s} />
                  <DeleteStoreDialog store={s} />
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Toko</th>
                  <th className="px-4 py-3 font-medium">Kota</th>
                  <th className="px-4 py-3 text-right font-medium">Radius</th>
                  <th className="hidden px-4 py-3 text-right font-medium lg:table-cell">Admin</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="max-w-xs px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium">{s.name}</span>
                        {s.isMain && <MainStoreBadge />}
                      </div>
                      <p className="line-clamp-1 text-xs text-slate-500">{s.addressLine}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{formatCityName(s.city)}</p>
                      <p className="text-xs text-slate-500">{s.city.province.name}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{s.maxDistanceKm} km</td>
                    <td className="hidden px-4 py-3 text-right tabular-nums lg:table-cell">{s.adminCount}</td>
                    <td className="px-4 py-3">
                      <StoreStatusBadge isActive={s.isActive} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <StoreFormDialog mode="edit" cities={cities} store={s} />
                        <DeleteStoreDialog store={s} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination meta={meta} pathname="/admin/stores" searchParams={params} itemLabel="toko" />
    </div>
  );
}

/**
 * Form GET biasa: submit mengubah URL (?search=&status=) dan otomatis kembali ke halaman 1.
 * Di mobile input memenuhi lebar layar, select & tombol berbagi satu baris.
 */
function StoresFilter({ search, status }: { search?: string; status?: Status }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
  const hasFilter = Boolean(search || status);

  return (
    <form
      action="/admin/stores"
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={`${search ?? ""}|${status ?? ""}`}
      className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Cari nama toko atau kota"
          aria-label="Cari nama toko atau kota"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <div className="flex gap-2">
        <select name="status" defaultValue={status ?? ""} aria-label="Filter status" className={`${inputClass} flex-1 sm:flex-none`}>
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Terapkan
        </button>
        {hasFilter && (
          <Link
            href="/admin/stores"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <X className="size-4" />
            Reset
          </Link>
        )}
      </div>
    </form>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Store className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter
          ? "Tidak ada toko yang cocok dengan filter."
          : "Belum ada toko. Klik \"Tambah Toko\" untuk membuat yang pertama."}
      </p>
      {hasFilter && (
        <Link href="/admin/stores" className="mt-3 text-sm font-medium text-emerald-700 hover:underline">
          Hapus filter
        </Link>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="h-[72px] border-b border-slate-200 p-4">
        <div className="h-full animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
