import Link from "next/link";
import { buildHref, type SearchParams } from "@/lib/pagination";
import { SALES_REPORT_PATH, SALES_TABS, type SalesTab } from "@/lib/report";

/** Tab laporan penjualan. Periode dan toko dipertahankan; pencarian dan urutan dimulai ulang. */
export function ReportTabs({ active, params }: { active: SalesTab; params: SearchParams }) {
  return (
    <nav aria-label="Jenis laporan" className="flex gap-1 overflow-x-auto border-b border-slate-200">
      {SALES_TABS.map(({ value, label }) => (
        <Link
          key={value}
          href={buildHref(SALES_REPORT_PATH, params, {
            tab: value === "monthly" ? null : value,
            page: null,
            search: null,
            sortBy: null,
            order: null,
          })}
          aria-current={value === active ? "page" : undefined}
          className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-500 ${
            value === active
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
