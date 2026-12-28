import { formatRupiah } from "@/lib/format";
import type { SalesBreakdownRow } from "@/types/report";

/** Batang horizontal pendapatan tertinggi. Semua nilai tertulis, jadi tidak butuh tooltip. */
export function SalesRankingChart({ title, rows }: { title: string; rows: SalesBreakdownRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.revenue));

  return (
    <section aria-labelledby="ranking-chart-title" className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 id="ranking-chart-title" className="text-sm font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">Rupiah, setelah diskon produk</p>
      <ol className="mt-4 space-y-3">
        {rows.map((row) => (
          <li key={row.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-slate-700">{row.name}</span>
              <span className="shrink-0 font-medium tabular-nums text-slate-900">{formatRupiah(row.revenue)}</span>
            </div>
            <div aria-hidden className="mt-1 h-3">
              <div className="h-full rounded-r bg-emerald-600" style={{ width: `${(row.revenue / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
