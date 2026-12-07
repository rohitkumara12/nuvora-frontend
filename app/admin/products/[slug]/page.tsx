import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, History, Pencil, Store } from "lucide-react";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { formatDateTime, formatRupiah, formatWeight } from "@/lib/format";
import { ProductGallery } from "@/components/admin/products/product-gallery";
import { ProductStatusBadge, StockBadge } from "@/components/admin/products/stock-badge";
import { JOURNAL_REASON_LABEL, LOW_STOCK_THRESHOLD, type AdminProductDetail, type StockJournalEntry, type StoreStock } from "@/types/product";
import type { User } from "@/types/user";

export const metadata: Metadata = { title: "Detail Produk" };

export default function ProductDetailPage({ params }: PageProps<"/admin/products/[slug]">) {
  return (
    <>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        Kembali ke produk
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </>
  );
}

async function getProduct(slug: string) {
  try {
    const { data } = await serverFetch<{ data: AdminProductDetail }>(`/admin/products/${encodeURIComponent(slug)}`);
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireAdmin();
  const { slug } = await params;
  const product = await getProduct(slug);

  return (
    <div className="space-y-6">
      {/* Judul */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight break-words sm:text-2xl">{product.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {product.category.name} · <span className="font-mono text-xs">{product.slug}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 self-start">
          <ProductStatusBadge isActive={product.isActive} />
          {user.role === "SUPER_ADMIN" && (
            <Link
              href={`/admin/products/${product.slug}/edit`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Pencil className="size-3.5" />
              Ubah
            </Link>
          )}
        </div>
      </div>

      {/* Mobile: 1 kolom. Tablet: foto & info berdampingan. Desktop: foto & info di kiri, stok di kanan. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="grid min-w-0 gap-6 md:grid-cols-2 md:items-start lg:grid-cols-1">
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            {/* Di tablet foto tidak perlu selebar layar */}
            <div className="mx-auto max-w-xs sm:max-w-sm md:max-w-none">
              <ProductGallery
                name={product.name}
                images={product.images}
                productId={user.role === "SUPER_ADMIN" ? product.id : undefined}
              />
            </div>
          </section>
          <ProductInfo product={product} />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-2">
          <StockSummary product={product} />
          <StoreStockList stocks={product.stocks} user={user} />
          <RecentJournals journals={product.recentJournals} />
        </div>
      </div>
    </div>
  );
}

function ProductInfo({ product }: { product: AdminProductDetail }) {
  const rows: [string, string][] = [
    ["Harga", formatRupiah(product.price)],
    ["Berat", formatWeight(product.weightGram)],
    ["Kategori", product.category.name],
    ["Dibuat", formatDateTime(product.createdAt)],
    ["Diperbarui", formatDateTime(product.updatedAt)],
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="mb-3 font-semibold">Informasi produk</h2>
      <dl className="divide-y divide-slate-100 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-1 mt-4 text-sm font-medium text-slate-500">Deskripsi</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed">{product.description}</p>
    </section>
  );
}

function StockSummary({ product }: { product: AdminProductDetail }) {
  const available = product.stocks.filter((s) => s.stock > 0).length;
  const low = product.stocks.filter((s) => s.stock > 0 && s.stock <= LOW_STOCK_THRESHOLD).length;
  const empty = product.stocks.length - available;

  const cards = [
    { label: "Total stok", value: product.totalStock.toLocaleString("id-ID"), tone: "text-slate-900" },
    { label: "Toko tersedia", value: `${available}/${product.stocks.length}`, tone: "text-emerald-700" },
    { label: "Stok menipis", value: low, tone: low > 0 ? "text-amber-600" : "text-slate-900" },
    { label: "Stok habis", value: empty, tone: empty > 0 ? "text-red-600" : "text-slate-900" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500 sm:text-sm">{card.label}</p>
          <p className={`mt-1 text-2xl font-semibold tabular-nums ${card.tone}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}

function StoreStockList({ stocks, user }: { stocks: StoreStock[]; user: User }) {
  const isSuper = user.role === "SUPER_ADMIN";

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4 sm:px-5">
        <h2 className="font-semibold">Stok per toko</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          {isSuper ? "Semua toko." : "Anda hanya dapat melihat stok di toko Anda."} Batas menipis: ≤{" "}
          {LOW_STOCK_THRESHOLD}.
        </p>
      </div>

      {stocks.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-slate-500">Belum ada toko.</p>
      ) : (
        <>
          {/* Mobile: daftar ringkas */}
          <ul className="divide-y divide-slate-100 sm:hidden">
            {stocks.map((s) => (
              <li key={s.store.id} className="flex items-center gap-3 p-4">
                <StoreIcon isMain={s.store.isMain} />
                <div className="min-w-0 flex-1">
                  <StoreName store={s.store} />
                  <p className="truncate text-xs text-slate-500">
                    {s.store.cityName}
                    {s.updatedAt && ` · ${formatDateTime(s.updatedAt)}`}
                  </p>
                </div>
                <StockBadge stock={s.stock} showLabel />
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Toko</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">Kota</th>
                  <th className="px-5 py-3 font-medium">Terakhir berubah</th>
                  <th className="px-5 py-3 text-right font-medium">Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stocks.map((s) => (
                  <tr key={s.store.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <StoreIcon isMain={s.store.isMain} />
                        <div className="min-w-0">
                          <StoreName store={s.store} />
                          <p className="text-xs text-slate-500 md:hidden">{s.store.cityName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-5 py-3 text-slate-600 md:table-cell">{s.store.cityName}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {s.updatedAt ? formatDateTime(s.updatedAt) : "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <StockBadge stock={s.stock} showLabel />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function StoreIcon({ isMain }: { isMain: boolean }) {
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
        isMain ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
      }`}
    >
      <Store className="size-4" />
    </span>
  );
}

function StoreName({ store }: { store: StoreStock["store"] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
      <span className="truncate">{store.name}</span>
      {store.isMain && <span className="text-[11px] font-medium text-emerald-700">Utama</span>}
      {!store.isActive && <span className="text-[11px] font-medium text-slate-400">Nonaktif</span>}
    </p>
  );
}

function RecentJournals({ journals }: { journals: StockJournalEntry[] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 p-4 sm:px-5">
        <History className="size-4 text-slate-400" />
        <h2 className="font-semibold">Riwayat stok terakhir</h2>
      </div>

      {journals.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-slate-500">Belum ada perubahan stok.</p>
      ) : (
        <ol className="divide-y divide-slate-100">
          {journals.map((j) => {
            const isIn = j.type === "IN";
            return (
              <li key={j.id} className="flex gap-3 p-4 sm:px-5">
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                    isIn ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                  }`}
                >
                  {isIn ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm font-medium">
                      {JOURNAL_REASON_LABEL[j.reason]} · <span className="font-normal text-slate-600">{j.store.name}</span>
                    </p>
                    <p className={`text-sm font-semibold tabular-nums ${isIn ? "text-emerald-700" : "text-red-600"}`}>
                      {isIn ? "+" : "−"}
                      {j.quantity.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {j.quantityBefore.toLocaleString("id-ID")} → {j.quantityAfter.toLocaleString("id-ID")} ·{" "}
                    {formatDateTime(j.createdAt)}
                    {j.createdBy && ` · ${j.createdBy}`}
                  </p>
                  {j.note && <p className="mt-1 text-xs text-slate-600">{j.note}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-2/3 max-w-sm animate-pulse rounded bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
