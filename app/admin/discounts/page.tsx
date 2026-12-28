import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Percent, Search, X } from "lucide-react";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { formatDateRange } from "@/lib/format";
import { DISCOUNT_STATUS_LABEL, DISCOUNT_TYPE_LABEL, formatDiscountRule } from "@/lib/discount";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { NoStoreNotice } from "@/components/admin/no-store-notice";
import { DiscountStatusBadge, DiscountTypeBadge } from "@/components/admin/discounts/discount-badges";
import { DiscountFormDialog } from "@/components/admin/discounts/discount-form-dialog";
import { ToggleDiscountDialog } from "@/components/admin/discounts/toggle-discount-dialog";
import { DeleteDiscountDialog } from "@/components/admin/discounts/delete-discount-dialog";
import { DISCOUNT_STATUSES, DISCOUNT_TYPES, type AdminDiscount, type DiscountStatus, type DiscountType } from "@/types/discount";
import type { InventoryStore } from "@/types/inventory";

export const metadata: Metadata = { title: "Diskon" };

const PAGE_SIZE = 10;
const PATH = "/admin/discounts";

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  storeId: z.uuid().optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  type: z.enum(DISCOUNT_TYPES).optional().catch(undefined),
  status: z.enum(DISCOUNT_STATUSES).optional().catch(undefined),
});

type Filters = z.infer<typeof filterSchema>;

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    storeId: firstParam(params.storeId) || undefined,
    search: firstParam(params.search) || undefined,
    type: firstParam(params.type) || undefined,
    status: firstParam(params.status) || undefined,
  });
}

/**
 * Toko yang boleh dikelola aktor (super admin: semua; store admin: tokonya).
 * `noStore` = store admin belum ditugaskan ke toko (backend 403).
 */
async function getStores(): Promise<{ stores: InventoryStore[] } | { noStore: string }> {
  try {
    const { data } = await serverFetch<{ data: InventoryStore[] }>("/admin/inventory/stores");
    return { stores: data };
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return { noStore: error.message };
    throw error;
  }
}

export default function DiscountsPage({ searchParams }: PageProps<"/admin/discounts">) {
  return (
    <>
      <PageHeader
        title="Diskon"
        description="Atur diskon langsung, minimal belanja, dan beli X gratis Y."
        actions={
          <Suspense fallback={null}>
            <CreateDiscountButton />
          </Suspense>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <DiscountList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CreateDiscountButton() {
  const user = await requireAdmin();
  const result = await getStores();
  if ("noStore" in result || result.stores.length === 0) return null;
  return <DiscountFormDialog mode="create" isSuper={user.role === "SUPER_ADMIN"} stores={result.stores} />;
}

async function DiscountList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireAdmin();
  const isSuper = user.role === "SUPER_ADMIN";
  const params = await searchParams;
  const filters = parseFilters(params);

  const result = await getStores();
  if ("noStore" in result) return <NoStoreNotice message={result.noStore} />;
  const { stores } = result;
  if (stores.length === 0) return <NoStoreNotice message="Belum ada toko." hint="Tambahkan toko di menu Toko." />;

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  // Store admin selalu tokonya sendiri; storeId di URL tidak dikirim supaya tidak memicu 403.
  if (isSuper && filters.storeId) query.set("storeId", filters.storeId);
  if (filters.search) query.set("search", filters.search);
  if (filters.type) query.set("type", filters.type);
  if (filters.status) query.set("status", filters.status);

  const { items, meta } = await serverFetch<Paginated<AdminDiscount>>(`/admin/discounts?${query}`);

  // ?page= melebihi jumlah halaman (mis. setelah menghapus diskon terakhir di halaman ini) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref(PATH, params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = Boolean(filters.search || filters.type || filters.status || (isSuper && filters.storeId));

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <DiscountsFilter filters={filters} stores={isSuper ? stores : null} />
      {!isSuper && (
        <p className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
          Menampilkan diskon {stores[0]?.name ?? "toko Anda"}.
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <>
          {/* Mobile: kartu */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((d) => (
              <li key={d.id} className="p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="mr-1 font-medium">{d.name}</p>
                  <DiscountStatusBadge status={d.status} />
                </div>
                <p className="mt-0.5 text-sm text-slate-600">{d.product?.name ?? "Semua produk"}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <DiscountTypeBadge type={d.type} />
                  <span className="text-sm">{formatDiscountRule(d)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDateRange(d.startAt, d.endAt)}
                  {isSuper && ` · ${d.store.name}`}
                </p>
                <RowActions discount={d} />
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Diskon</th>
                  <th className="px-4 py-3 font-medium">Tipe</th>
                  <th className="px-4 py-3 font-medium">Aturan</th>
                  {isSuper && <th className="hidden px-4 py-3 font-medium lg:table-cell">Toko</th>}
                  <th className="px-4 py-3 font-medium">Periode</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="max-w-56 px-4 py-3">
                      <p className="font-medium">{d.name}</p>
                      <p className="line-clamp-1 text-xs text-slate-500">{d.product?.name ?? "Semua produk"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <DiscountTypeBadge type={d.type} />
                    </td>
                    <td className="max-w-56 px-4 py-3">{formatDiscountRule(d)}</td>
                    {isSuper && <td className="hidden px-4 py-3 lg:table-cell">{d.store.name}</td>}
                    <td className="min-w-40 px-4 py-3 text-xs text-slate-600">{formatDateRange(d.startAt, d.endAt)}</td>
                    <td className="px-4 py-3">
                      <DiscountStatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3">
                      <RowActions discount={d} className="justify-end" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination meta={meta} pathname={PATH} searchParams={params} itemLabel="diskon" />
    </div>
  );
}

function RowActions({ discount, className = "mt-3" }: { discount: AdminDiscount; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <DiscountFormDialog mode="edit" discount={discount} />
      <ToggleDiscountDialog discount={discount} />
      <DeleteDiscountDialog discount={discount} />
    </div>
  );
}

/** Form GET biasa: submit mengubah URL dan otomatis kembali ke halaman 1. */
function DiscountsFilter({ filters, stores }: { filters: Filters; stores: InventoryStore[] | null }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
  const storeId = stores ? filters.storeId : undefined;
  const hasFilter = Boolean(filters.search || filters.type || filters.status || storeId);

  return (
    <form
      action={PATH}
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={[filters.search, filters.type, filters.status, storeId].join("|")}
      className="flex flex-col gap-2 border-b border-slate-200 p-4 lg:flex-row lg:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={filters.search}
          maxLength={100}
          placeholder="Cari nama diskon atau produk"
          aria-label="Cari nama diskon atau produk"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {stores && (
          <select name="storeId" defaultValue={storeId ?? ""} aria-label="Filter toko" className={`${inputClass} col-span-2 sm:w-44`}>
            <option value="">Semua toko</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        )}
        <select name="type" defaultValue={filters.type ?? ""} aria-label="Filter tipe" className={inputClass}>
          <option value="">Semua tipe</option>
          {DISCOUNT_TYPES.map((type: DiscountType) => (
            <option key={type} value={type}>
              {DISCOUNT_TYPE_LABEL[type]}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Filter status" className={inputClass}>
          <option value="">Semua status</option>
          {DISCOUNT_STATUSES.map((status: DiscountStatus) => (
            <option key={status} value={status}>
              {DISCOUNT_STATUS_LABEL[status]}
            </option>
          ))}
        </select>
        <div className="col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:flex-none"
          >
            Terapkan
          </button>
          {hasFilter && (
            <Link
              href={PATH}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="size-4" />
              Reset
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Percent className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter
          ? "Tidak ada diskon yang cocok dengan filter."
          : "Belum ada diskon. Klik \"Tambah Diskon\" untuk membuat yang pertama."}
      </p>
      {hasFilter && (
        <Link href={PATH} className="mt-3 text-sm font-medium text-emerald-700 hover:underline">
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
