import Link from "next/link";
import { History } from "lucide-react";
import { Pagination } from "@/components/admin/pagination";
import { SortableHeader } from "@/components/admin/sortable-header";
import type { SearchParams } from "@/lib/pagination";
import { DEFAULT_STOCK_SORT, STOCK_REPORT_PATH, toQuery, type StockSummaryFilters } from "@/lib/report";
import type { StockSummaryPage, StockSummaryRow } from "@/types/report";

const number = (value: number) => value.toLocaleString("id-ID");

/** "+12" hijau, "−3" merah, 0 abu-abu. */
function Movement({ type, value }: { type: "IN" | "OUT"; value: number }) {
  if (value === 0) return <span className="text-slate-400">0</span>;
  return (
    <span className={type === "IN" ? "text-emerald-700" : "text-red-600"}>
      {type === "IN" ? "+" : "−"}
      {number(value)}
    </span>
  );
}

function HistoryLink({ row, href }: { row: StockSummaryRow; href: string }) {
  return (
    <Link
      href={href}
      aria-label={`Riwayat stok ${row.name}`}
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
    >
      <History className="size-3.5" aria-hidden />
      Riwayat
    </Link>
  );
}

type Props = { report: StockSummaryPage; filters: StockSummaryFilters; storeId?: string; params: SearchParams };

function StockCards({ rows, historyHref }: { rows: StockSummaryRow[]; historyHref: (id: string) => string }) {
  return (
    <ul className="divide-y divide-slate-100 md:hidden">
      {rows.map((row) => (
        <li key={row.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="break-words text-sm font-medium">{row.name}</p>
              <p className="text-xs text-slate-500">{row.categoryName}</p>
            </div>
            <HistoryLink row={row} href={historyHref(row.id)} />
          </div>
          <dl className="mt-3 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm tabular-nums">
            <div>
              <dt className="text-[11px] text-slate-500">Awal</dt>
              <dd>{number(row.openingStock)}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">Tambah</dt>
              <dd>
                <Movement type="IN" value={row.totalIn} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">Kurang</dt>
              <dd>
                <Movement type="OUT" value={row.totalOut} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">Akhir</dt>
              <dd className="font-semibold">{number(row.closingStock)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function StockSummaryTable({ report, filters, storeId, params }: Props) {
  const historyHref = (id: string) => `${STOCK_REPORT_PATH}/${id}?${toQuery({ ...filters.period, storeId })}`;
  const sort = {
    sortBy: filters.sortBy,
    order: filters.order,
    defaultSort: DEFAULT_STOCK_SORT,
    pathname: STOCK_REPORT_PATH,
    searchParams: params,
  };
  const numeric = { ...sort, firstOrder: "desc", align: "right" } as const;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <StockCards rows={report.items} historyHref={historyHref} />
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="sr-only">Ringkasan stok per produk</caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <SortableHeader {...sort} label="Produk" field="name" className="text-left" />
              <SortableHeader {...numeric} label="Stok awal" field="openingStock" />
              <SortableHeader {...numeric} label="Penambahan" field="totalIn" />
              <SortableHeader {...numeric} label="Pengurangan" field="totalOut" />
              <SortableHeader {...numeric} label="Stok akhir" field="closingStock" />
              <th scope="col" className="px-4 py-3 font-medium">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.items.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                <th scope="row" className="max-w-xs px-4 py-3 text-left font-normal">
                  <span className="font-medium">{row.name}</span>
                  <span className="block text-xs text-slate-500">{row.categoryName}</span>
                </th>
                <td className="px-4 py-3">{number(row.openingStock)}</td>
                <td className="px-4 py-3">
                  <Movement type="IN" value={row.totalIn} />
                </td>
                <td className="px-4 py-3">
                  <Movement type="OUT" value={row.totalOut} />
                </td>
                <td className="px-4 py-3 font-semibold">{number(row.closingStock)}</td>
                <td className="px-4 py-3">
                  <HistoryLink row={row} href={historyHref(row.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={report.meta} pathname={STOCK_REPORT_PATH} searchParams={params} itemLabel="produk" />
    </div>
  );
}
