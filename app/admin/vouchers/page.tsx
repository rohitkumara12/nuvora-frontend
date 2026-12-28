import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Search, Ticket, X } from "lucide-react";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type Paginated, type SearchParams } from "@/lib/pagination";
import { VOUCHER_SCOPE_LABEL, VOUCHER_STATUS_LABEL, formatVoucherRule, formatVoucherValidity } from "@/lib/voucher";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { NoStoreNotice } from "@/components/admin/no-store-notice";
import { AllStoresBadge, VoucherScopeBadge, VoucherStatusBadge } from "@/components/admin/vouchers/voucher-badges";
import { VoucherFormDialog } from "@/components/admin/vouchers/voucher-form-dialog";
import { ToggleVoucherDialog } from "@/components/admin/vouchers/toggle-voucher-dialog";
import { DeleteVoucherDialog } from "@/components/admin/vouchers/delete-voucher-dialog";
import { VOUCHER_SCOPES, VOUCHER_STATUSES, type AdminVoucher, type VoucherScope, type VoucherStatus } from "@/types/voucher";
import type { InventoryStore } from "@/types/inventory";

export const metadata: Metadata = { title: "Voucher" };

const PAGE_SIZE = 10;
const PATH = "/admin/vouchers";

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  storeId: z.uuid().optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  scope: z.enum(VOUCHER_SCOPES).optional().catch(undefined),
  status: z.enum(VOUCHER_STATUSES).optional().catch(undefined),
});

type Filters = z.infer<typeof filterSchema>;

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    storeId: firstParam(params.storeId) || undefined,
    search: firstParam(params.search) || undefined,
    scope: firstParam(params.scope) || undefined,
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

export default function VouchersPage({ searchParams }: PageProps<"/admin/vouchers">) {
  return (
    <>
      <PageHeader
        title="Voucher"
        description="Buat voucher untuk produk tertentu, total belanja, atau ongkos kirim."
        actions={
          <Suspense fallback={null}>
            <CreateVoucherButton />
          </Suspense>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <VoucherList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CreateVoucherButton() {
  const user = await requireAdmin();
  const isSuper = user.role === "SUPER_ADMIN";
  const result = await getStores();
  if ("noStore" in result) return null;
  // Super admin tetap bisa membuat voucher semua toko walau belum ada toko.
  if (!isSuper && result.stores.length === 0) return null;
  return <VoucherFormDialog mode="create" isSuper={isSuper} stores={result.stores} />;
}

/** Keterangan di bawah nama: produk (scope PRODUCT) dan/atau toko. */
function VoucherTarget({ v, showStore }: { v: AdminVoucher; showStore: boolean }) {
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
      {v.product && <span className="line-clamp-1">{v.product.name}</span>}
      {v.store === null ? <AllStoresBadge /> : showStore && <span>{v.store.name}</span>}
    </div>
  );
}

async function VoucherList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireAdmin();
  const isSuper = user.role === "SUPER_ADMIN";
  const params = await searchParams;
  const filters = parseFilters(params);

  const result = await getStores();
  if ("noStore" in result) return <NoStoreNotice message={result.noStore} />;
  const { stores } = result;
  if (!isSuper && stores.length === 0) return <NoStoreNotice message="Belum ada toko." />;

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  // Store admin selalu tokonya sendiri; storeId di URL tidak dikirim supaya tidak memicu 403.
  if (isSuper && filters.storeId) query.set("storeId", filters.storeId);
  if (filters.search) query.set("search", filters.search);
  if (filters.scope) query.set("scope", filters.scope);
  if (filters.status) query.set("status", filters.status);

  const { items, meta } = await serverFetch<Paginated<AdminVoucher>>(`/admin/vouchers?${query}`);

  // ?page= melebihi jumlah halaman (mis. setelah menghapus voucher terakhir di halaman ini) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref(PATH, params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = Boolean(filters.search || filters.scope || filters.status || (isSuper && filters.storeId));

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <VouchersFilter filters={filters} stores={isSuper ? stores : null} />
      {!isSuper && (
        <p className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
          Menampilkan voucher {stores[0]?.name ?? "toko Anda"}. Voucher untuk semua toko dikelola Super Admin.
        </p>
      )}

      {items.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <>
          {/* Mobile: kartu */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((v) => (
              <li key={v.id} className="p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="mr-1 font-medium">{v.name}</p>
                  <VoucherStatusBadge status={v.status} />
                </div>
                <VoucherTarget v={v} showStore={isSuper} />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <VoucherScopeBadge scope={v.scope} />
                  <span className="text-sm">{formatVoucherRule(v)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{formatVoucherValidity(v)}</p>
                <RowActions voucher={v} />
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Voucher</th>
                  <th className="px-4 py-3 font-medium">Jenis</th>
                  <th className="px-4 py-3 font-medium">Potongan</th>
                  <th className="px-4 py-3 font-medium">Berlaku</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="max-w-56 px-4 py-3">
                      <p className="font-medium">{v.name}</p>
                      <VoucherTarget v={v} showStore={isSuper} />
                    </td>
                    <td className="px-4 py-3">
                      <VoucherScopeBadge scope={v.scope} />
                    </td>
                    <td className="max-w-56 px-4 py-3">{formatVoucherRule(v)}</td>
                    <td className="min-w-40 px-4 py-3 text-xs text-slate-600">{formatVoucherValidity(v)}</td>
                    <td className="px-4 py-3">
                      <VoucherStatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3">
                      <RowActions voucher={v} className="justify-end" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination meta={meta} pathname={PATH} searchParams={params} itemLabel="voucher" />
    </div>
  );
}

function RowActions({ voucher, className = "mt-3" }: { voucher: AdminVoucher; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <VoucherFormDialog mode="edit" voucher={voucher} />
      <ToggleVoucherDialog voucher={voucher} />
      <DeleteVoucherDialog voucher={voucher} />
    </div>
  );
}

/** Form GET biasa: submit mengubah URL dan otomatis kembali ke halaman 1. */
function VouchersFilter({ filters, stores }: { filters: Filters; stores: InventoryStore[] | null }) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
  const storeId = stores ? filters.storeId : undefined;
  const hasFilter = Boolean(filters.search || filters.scope || filters.status || storeId);

  return (
    <form
      action={PATH}
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={[filters.search, filters.scope, filters.status, storeId].join("|")}
      className="flex flex-col gap-2 border-b border-slate-200 p-4 lg:flex-row lg:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={filters.search}
          maxLength={100}
          placeholder="Cari nama voucher atau produk"
          aria-label="Cari nama voucher atau produk"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {stores && stores.length > 0 && (
          <select name="storeId" defaultValue={storeId ?? ""} aria-label="Filter toko" className={`${inputClass} col-span-2 sm:w-44`}>
            <option value="">Semua toko</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        )}
        <select name="scope" defaultValue={filters.scope ?? ""} aria-label="Filter jenis" className={inputClass}>
          <option value="">Semua jenis</option>
          {VOUCHER_SCOPES.map((scope: VoucherScope) => (
            <option key={scope} value={scope}>
              {VOUCHER_SCOPE_LABEL[scope]}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Filter status" className={inputClass}>
          <option value="">Semua status</option>
          {VOUCHER_STATUSES.map((status: VoucherStatus) => (
            <option key={status} value={status}>
              {VOUCHER_STATUS_LABEL[status]}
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
      <Ticket className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter
          ? "Tidak ada voucher yang cocok dengan filter."
          : "Belum ada voucher. Klik \"Tambah Voucher\" untuk membuat yang pertama."}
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
