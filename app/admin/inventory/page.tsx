import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Boxes, LayoutGrid, Search, Store, X } from "lucide-react";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, pageParamSchema, type SearchParams } from "@/lib/pagination";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { ProductThumb } from "@/components/admin/products/product-thumb";
import { StockBadge } from "@/components/admin/products/stock-badge";
import { StoreStatusBadge } from "@/components/admin/stores/store-badges";
import { AdjustStockDialog } from "@/components/admin/inventory/adjust-stock-dialog";
import { JournalHistoryButton, JournalHistoryProvider } from "@/components/admin/inventory/journal-history-panel";
import { LastChange } from "@/components/admin/inventory/journal-item";
import { StoreChooser } from "@/components/admin/inventory/store-chooser";
import { StorePicker } from "@/components/admin/inventory/store-picker";
import { LOW_STOCK_THRESHOLD } from "@/types/product";
import type { InventoryPage, InventoryRow, InventoryStore } from "@/types/inventory";

export const metadata: Metadata = { title: "Inventori" };

const PAGE_SIZE = 10;
const STOCK_FILTERS = ["low", "empty"] as const;
type StockFilter = (typeof STOCK_FILTERS)[number];

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  storeId: z.uuid().optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  stock: z.enum(STOCK_FILTERS).optional().catch(undefined),
});

function parseFilters(params: SearchParams) {
  return filterSchema.parse({
    page: firstParam(params.page),
    storeId: firstParam(params.storeId) || undefined,
    search: firstParam(params.search) || undefined,
    stock: firstParam(params.stock) || undefined,
  });
}

export default function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  return (
    <>
      <PageHeader title="Inventori" description="Stok produk per toko. Setiap perubahan stok dicatat di jurnal." />
      <Suspense fallback={<ListSkeleton />}>
        <InventoryList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function InventoryList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireAdmin();
  const isSuper = user.role === "SUPER_ADMIN";
  const params = await searchParams;
  const filters = parseFilters(params);

  // Toko dulu: backend mewajibkan storeId untuk super admin.
  let stores: InventoryStore[];
  try {
    ({ data: stores } = await serverFetch<{ data: InventoryStore[] }>("/admin/inventory/stores"));
  } catch (error) {
    // Store admin yang belum ditugaskan ke toko.
    if (error instanceof ApiError && error.status === 403) return <NoStoreNotice message={error.message} />;
    throw error;
  }
  if (stores.length === 0) return <NoStoreNotice message="Belum ada toko." hint="Tambahkan toko di menu Toko." />;

  // Super admin wajib memilih toko dulu; storeId yang tidak dikenal → kembali ke layar pilih toko.
  if (isSuper && !filters.storeId) return <StoreChooser stores={stores} />;
  if (isSuper && !stores.some((s) => s.id === filters.storeId)) redirect("/admin/inventory");

  const query = new URLSearchParams({ page: String(filters.page), limit: String(PAGE_SIZE) });
  if (isSuper && filters.storeId) query.set("storeId", filters.storeId);
  // Store admin selalu tokonya sendiri; storeId di URL tidak dikirim supaya tidak memicu 403.
  if (filters.search) query.set("search", filters.search);
  if (filters.stock) query.set("stock", filters.stock);

  let inventory: InventoryPage;
  try {
    inventory = await serverFetch<InventoryPage>(`/admin/inventory?${query}`);
  } catch (error) {
    // Toko terhapus di antara dua request → kembali ke layar pilih toko.
    if (error instanceof ApiError && error.status === 404) redirect("/admin/inventory");
    throw error;
  }

  const { items, meta, store } = inventory;

  // ?page= melebihi jumlah halaman (mis. setelah filter berubah) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref("/admin/inventory", params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = Boolean(filters.search || filters.stock);
  // Reset filter tetap di toko yang sama.
  const resetHref = isSuper ? buildHref("/admin/inventory", {}, { storeId: store.id }) : "/admin/inventory";

  return (
    // key: panel riwayat tertutup saat toko diganti.
    <JournalHistoryProvider key={store.id} storeId={store.id} storeName={store.name}>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          {isSuper ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <StorePicker stores={stores} value={store.id} params={params} />
              <Link
                href="/admin/inventory"
                className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
              >
                <LayoutGrid className="size-4" />
                Semua toko
              </Link>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm text-slate-600">
              <Store className="size-4 text-slate-400" />
              Toko: <span className="font-medium text-slate-900">{store.name}</span>
            </p>
          )}
          {!store.isActive && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <StoreStatusBadge isActive={false} />
              Toko tidak tampil untuk pembeli.
            </div>
          )}
        </div>

        <InventoryFilter
          storeId={isSuper ? store.id : undefined}
          search={filters.search}
          stock={filters.stock}
          resetHref={resetHref}
        />

        {items.length === 0 ? (
          <EmptyState hasFilter={hasFilter} resetHref={resetHref} />
        ) : (
          <>
            {/* Mobile: kartu */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {items.map((row) => (
                <li key={row.product.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <ProductThumb url={row.product.imageUrl} name={row.product.name} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <ProductName row={row} />
                      <p className="text-xs text-slate-500">{row.product.categoryName}</p>
                    </div>
                    <StockBadge stock={row.stock} showLabel />
                  </div>
                  <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2">
                    <LastChange journal={row.lastJournal} />
                  </div>
                  <RowActions row={row} store={store} />
                </li>
              ))}
            </ul>

            {/* Tablet & desktop: tabel */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Produk</th>
                    <th className="px-4 py-3 text-right font-medium">Stok</th>
                    <th className="px-4 py-3 font-medium">Perubahan terakhir</th>
                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row) => (
                    <tr key={row.product.id} className="hover:bg-slate-50">
                      <td className="max-w-xs px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ProductThumb url={row.product.imageUrl} name={row.product.name} className="size-10" />
                          <div className="min-w-0">
                            <ProductName row={row} />
                            <p className="text-xs text-slate-500">{row.product.categoryName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <StockBadge stock={row.stock} showLabel />
                      </td>
                      <td className="max-w-56 px-4 py-3">
                        <LastChange journal={row.lastJournal} />
                      </td>
                      <td className="px-4 py-3">
                        <RowActions row={row} store={store} className="justify-end" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <Pagination meta={meta} pathname="/admin/inventory" searchParams={params} itemLabel="produk" />
      </div>
    </JournalHistoryProvider>
  );
}

function ProductName({ row }: { row: InventoryRow }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2">
      <Link href={`/admin/products/${row.product.slug}`} className="font-medium hover:text-emerald-700 hover:underline">
        {row.product.name}
      </Link>
      {!row.product.isActive && <span className="text-[11px] font-medium text-slate-400">Nonaktif</span>}
    </p>
  );
}

function RowActions({ row, store, className = "" }: { row: InventoryRow; store: InventoryStore; className?: string }) {
  const product = { id: row.product.id, name: row.product.name };
  return (
    <div className={`mt-3 flex gap-2 md:mt-0 ${className}`}>
      <AdjustStockDialog
        storeId={store.id}
        storeName={store.name}
        product={product}
        stock={row.stock}
        hasStock={row.updatedAt !== null}
      />
      <JournalHistoryButton product={product} />
    </div>
  );
}

/**
 * Form GET biasa: submit mengubah URL (?search=&stock=) dan otomatis kembali ke halaman 1.
 * Toko terpilih ikut dikirim lewat input tersembunyi (Super Admin).
 */
function InventoryFilter({
  storeId,
  search,
  stock,
  resetHref,
}: {
  storeId?: string;
  search?: string;
  stock?: StockFilter;
  resetHref: string;
}) {
  const inputClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";
  const hasFilter = Boolean(search || stock);

  return (
    <form
      action="/admin/inventory"
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={`${storeId ?? ""}|${search ?? ""}|${stock ?? ""}`}
      className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center"
    >
      {storeId && <input type="hidden" name="storeId" value={storeId} />}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Cari produk atau kategori"
          aria-label="Cari produk atau kategori"
          className={`${inputClass} w-full pl-9`}
        />
      </div>
      <div className="flex gap-2">
        <select name="stock" defaultValue={stock ?? ""} aria-label="Filter stok" className={`${inputClass} flex-1 sm:flex-none`}>
          <option value="">Semua stok</option>
          <option value="low">Menipis (≤ {LOW_STOCK_THRESHOLD})</option>
          <option value="empty">Habis</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Terapkan
        </button>
        {hasFilter && (
          <Link
            href={resetHref}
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

function EmptyState({ hasFilter, resetHref }: { hasFilter: boolean; resetHref: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Boxes className="mb-3 size-8 text-slate-400" />
      <p className="text-sm text-slate-500">
        {hasFilter ? "Tidak ada produk yang cocok dengan filter." : "Belum ada produk."}
      </p>
      {hasFilter && (
        <Link href={resetHref} className="mt-3 text-sm font-medium text-emerald-700 hover:underline">
          Hapus filter
        </Link>
      )}
    </div>
  );
}

function NoStoreNotice({
  message,
  hint = "Hubungi Super Admin agar akun Anda ditugaskan ke toko.",
}: {
  message: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
      <Store className="mb-3 size-8 text-slate-400" />
      <p className="text-sm font-medium text-slate-900">{message}</p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="h-[70px] border-b border-slate-200 p-4">
        <div className="h-full w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="h-[72px] border-b border-slate-200 p-4">
        <div className="h-full animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <div className="size-10 animate-pulse rounded-lg bg-slate-100" />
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
