import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { buildHref, type SearchParams } from "@/lib/pagination";
import { MONTH_NAMES, SALES_REPORT_PATH } from "@/lib/report";
import type { MonthlySales, SalesTotals } from "@/types/report";

type Column = { key: keyof SalesTotals; label: string; isMoney: boolean; className?: string };

const COLUMNS: Column[] = [
  { key: "orderCount", label: "Pesanan", isMoney: false },
  { key: "grossSales", label: "Penjualan kotor", isMoney: true },
  { key: "discountTotal", label: "Diskon", isMoney: true },
  { key: "netSales", label: "Penjualan bersih", isMoney: true },
  // Disembunyikan di layar sedang supaya tabel muat; = total diterima - penjualan bersih.
  { key: "shippingTotal", label: "Ongkir", isMoney: true, className: "hidden xl:table-cell" },
  { key: "total", label: "Total diterima", isMoney: true },
];

function formatCell(row: SalesTotals, { key, isMoney }: Column) {
  return isMoney ? formatRupiah(row[key]) : row[key].toLocaleString("id-ID");
}

/** Nama bulan membuka rincian kategori untuk bulan dan toko yang sama. */
function MonthLink({ month, year, params }: { month: number; year: number; params: SearchParams }) {
  return (
    <Link
      href={buildHref(SALES_REPORT_PATH, params, { tab: "categories", year, month })}
      className="font-medium text-emerald-700 hover:underline"
    >
      {MONTH_NAMES[month - 1]}
    </Link>
  );
}

function MonthCards({ report, params }: { report: MonthlySales; params: SearchParams }) {
  return (
    <ul className="divide-y divide-slate-100 md:hidden">
      {report.months.map((row) => (
        <li key={row.month} className="px-4 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <MonthLink month={row.month} year={report.year} params={params} />
            <span className={`tabular-nums ${row.orderCount === 0 ? "text-sm text-slate-400" : "font-semibold"}`}>
              {formatRupiah(row.netSales)}
            </span>
          </div>
          {row.orderCount > 0 && (
            <dl className="mt-2 space-y-1 text-xs">
              {COLUMNS.filter(({ key }) => key !== "netSales").map((column) => (
                <div key={column.key} className="flex justify-between gap-3">
                  <dt className="text-slate-500">{column.label}</dt>
                  <dd className="tabular-nums text-slate-700">{formatCell(row, column)}</dd>
                </div>
              ))}
            </dl>
          )}
        </li>
      ))}
    </ul>
  );
}

export function MonthlySalesTable({ report, params }: { report: MonthlySales; params: SearchParams }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <MonthCards report={report} params={params} />
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full whitespace-nowrap text-right text-sm tabular-nums">
          <caption className="sr-only">Penjualan per bulan tahun {report.year}</caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th scope="col" className="px-3 py-3 text-left xl:px-4 font-medium">
                Bulan
              </th>
              {COLUMNS.map((column) => (
                <th key={column.key} scope="col" className={`px-3 py-3 font-medium xl:px-4 ${column.className ?? ""}`}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.months.map((row) => (
              <tr key={row.month} className="hover:bg-slate-50">
                <th scope="row" className="px-3 py-3 text-left xl:px-4 font-normal">
                  <MonthLink month={row.month} year={report.year} params={params} />
                </th>
                {COLUMNS.map((column) => (
                  <td
                    key={column.key}
                    className={`px-3 py-3 xl:px-4 ${row.orderCount === 0 ? "text-slate-400" : ""} ${column.className ?? ""}`}
                  >
                    {formatCell(row, column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold">
            <tr>
              <th scope="row" className="px-3 py-3 text-left xl:px-4">
                Total
              </th>
              {COLUMNS.map((column) => (
                <td key={column.key} className={`px-3 py-3 xl:px-4 ${column.className ?? ""}`}>
                  {formatCell(report.totals, column)}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
