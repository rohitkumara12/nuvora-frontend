import { Pagination } from "@/components/admin/pagination";
import { SortableHeader } from "@/components/admin/sortable-header";
import { formatRupiah } from "@/lib/format";
import type { Paginated, SearchParams } from "@/lib/pagination";
import { DEFAULT_SALES_SORT, SALES_REPORT_PATH, type SalesFilters } from "@/lib/report";
import type { SalesBreakdownRow } from "@/types/report";

type Props = {
  report: Paginated<SalesBreakdownRow>;
  filters: SalesFilters;
  params: SearchParams;
  /** "kategori" atau "produk". */
  noun: string;
};

function RowName({ row }: { row: SalesBreakdownRow }) {
  return (
    <>
      <span className="font-medium text-slate-900">{row.name}</span>
      {row.categoryName && <span className="block text-xs text-slate-500">{row.categoryName}</span>}
    </>
  );
}

function BreakdownCards({ rows }: { rows: SalesBreakdownRow[] }) {
  return (
    <ul className="divide-y divide-slate-100 md:hidden">
      {rows.map((row) => (
        <li key={row.id} className="p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words">
              <RowName row={row} />
            </p>
            <span className="shrink-0 font-semibold tabular-nums">{formatRupiah(row.revenue)}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {row.quantity.toLocaleString("id-ID")} terjual
            {row.freeQuantity > 0 && ` (${row.freeQuantity.toLocaleString("id-ID")} gratis)`} ·{" "}
            {row.orderCount.toLocaleString("id-ID")} pesanan
            {row.discount > 0 && ` · diskon ${formatRupiah(row.discount)}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function SalesBreakdownTable({ report, filters, params, noun }: Props) {
  const sort = {
    sortBy: filters.sortBy,
    order: filters.order,
    defaultSort: DEFAULT_SALES_SORT,
    pathname: SALES_REPORT_PATH,
    searchParams: params,
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <BreakdownCards rows={report.items} />
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Penjualan per {noun}</caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <SortableHeader {...sort} label={noun} field="name" className="text-left" />
              <th scope="col" className="px-4 py-3 font-medium">
                Pesanan
              </th>
              <SortableHeader {...sort} label="Terjual" field="quantity" firstOrder="desc" align="right" />
              <th scope="col" className="px-4 py-3 font-medium">
                Gratis
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Diskon produk
              </th>
              <SortableHeader {...sort} label="Pendapatan" field="revenue" firstOrder="desc" align="right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.items.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                <th scope="row" className="max-w-xs px-4 py-3 text-left font-normal">
                  <RowName row={row} />
                </th>
                <td className="px-4 py-3">{row.orderCount.toLocaleString("id-ID")}</td>
                <td className="px-4 py-3">{row.quantity.toLocaleString("id-ID")}</td>
                <td className="px-4 py-3">{row.freeQuantity.toLocaleString("id-ID")}</td>
                <td className="whitespace-nowrap px-4 py-3">{formatRupiah(row.discount)}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium">{formatRupiah(row.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={report.meta} pathname={SALES_REPORT_PATH} searchParams={params} itemLabel={noun} />
    </div>
  );
}
