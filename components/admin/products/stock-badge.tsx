import { LOW_STOCK_THRESHOLD } from "@/types/product";

const badge = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums";

/** Jumlah stok berwarna: merah = habis, kuning = menipis, hijau = aman. */
export function StockBadge({ stock, showLabel = false }: { stock: number; showLabel?: boolean }) {
  const qty = stock.toLocaleString("id-ID");

  if (stock === 0) return <span className={`${badge} bg-red-100 text-red-700`}>{showLabel ? "Habis" : qty}</span>;
  if (stock <= LOW_STOCK_THRESHOLD) {
    return <span className={`${badge} bg-amber-100 text-amber-700`}>{showLabel ? `${qty} · Menipis` : qty}</span>;
  }
  return <span className={`${badge} bg-emerald-100 text-emerald-700`}>{qty}</span>;
}

export function ProductStatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <span className={`${badge} bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`}>Aktif</span>
  ) : (
    <span className={`${badge} bg-slate-100 text-slate-600 ring-1 ring-slate-200`}>Nonaktif</span>
  );
}
