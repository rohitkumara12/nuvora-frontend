import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ChevronRight, PackageOpen, Plus, Search } from "lucide-react";
import { requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { formatRupiah, formatWeight } from "@/lib/format";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { ProductThumb } from "@/components/admin/products/product-thumb";
import { ProductStatusBadge, StockBadge } from "@/components/admin/products/stock-badge";
import type { AdminProductRow } from "@/types/product";

export const metadata: Metadata = { title: "Produk" };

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

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <Suspense fallback={<PageHeader title="Produk" />}>
        <Header />
      </Suspense>
      <Suspense fallback={<ListSkeleton />}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Header() {
  const user = await requireAdmin();
  const description =
    user.role === "SUPER_ADMIN"
      ? "Daftar produk beserta total stok di semua toko."
      : `Daftar produk beserta stok di ${user.store?.name ?? "toko Anda"} (read-only).`;
  const actions =
    user.role === "SUPER_ADMIN" ? (
      <Link
        href="/admin/products/new"
        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        <Plus className="size-4" />
        Tambah Produk
      </Link>
    ) : undefined;
  return <PageHeader title="Produk" description={description} actions={actions} />;
}

async function ProductList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseFilters(params);

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.search) query.set("search", filters.search);
  if (filters.status) query.set("status", filters.status);

  const { items, meta } = await serverFetch<Paginated<AdminProductRow>>(`/admin/products?${query}`);

  // ?page= melebihi jumlah halaman (mis. URL lama) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/products", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = Boolean(filters.search || filters.status);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <ProductsFilter search={filters.search} status={filters.status} />

      {items.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <>
          {/* Mobile: kartu */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/products/${p.slug}`}
                  className="flex items-center gap-3 p-4 active:bg-slate-50"
                >
                  <ProductThumb url={p.imageUrl} name={p.name} className="size-14" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {p.category.name} · {formatWeight(p.weightGram)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{formatRupiah(p.price)}</span>
                      <StockBadge stock={p.stock} />
                      {!p.isActive && <ProductStatusBadge isActive={false} />}
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Produk</th>
                  <th className="px-4 py-3 text-right font-medium">Harga</th>
                  <th className="hidden px-4 py-3 text-right font-medium lg:table-cell">Berat</th>
                  <th className="px-4 py-3 text-right font-medium">Stok</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => (
                  <tr key={p.id} className="group relative hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductThumb url={p.imageUrl} name={p.name} className="size-10" />
                        <div className="min-w-0">
                          {/* after:absolute membuat seluruh baris bisa diklik */}
                          <Link
                            href={`/admin/products/${p.slug}`}
                            className="font-medium after:absolute after:inset-0 group-hover:text-emerald-700"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-slate-500">{p.category.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatRupiah(p.price)}</td>
                    <td className="hidden whitespace-nowrap px-4 py-3 text-right text-slate-500 lg:table-cell">
                      {formatWeight(p.weightGram)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <StockBadge stock={p.stock} />
                    </td>
                    <td className="px-4 py-3">
                      <ProductStatusBadge isActive={p.isActive} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ChevronRight className="ml-auto size-4 text-slate-400 group-hover:text-emerald-600" aria-hidden />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination meta={meta} pathname="/admin/products" searchParams={params} itemLabel="produk" />
    </div>
  );
}

/**
 * Form GET biasa: submit mengubah URL (?search=&status=) dan otomatis kembali ke halaman 1.
 * Di mobile input memenuhi lebar layar, select & tombol berbagi satu baris.
 */
function ProductsFilter({ search, status }: { search?: string; status?: Status }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <form
      action="/admin/products"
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
          placeholder="Cari nama produk atau kategori"
          aria-label="Cari nama produk atau kategori"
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
      </div>
    </form>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <PackageOpen className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter ? "Tidak ada produk yang cocok dengan filter." : "Belum ada produk."}
      </p>
      {hasFilter && (
        <Link href="/admin/products" className="mt-3 text-sm font-medium text-emerald-700 hover:underline">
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
            <div className="size-12 animate-pulse rounded-lg bg-slate-100" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
