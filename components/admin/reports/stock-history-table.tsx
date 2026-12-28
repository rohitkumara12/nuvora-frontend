import { JournalItem, signedQuantity } from "@/components/admin/inventory/journal-item";
import { Pagination } from "@/components/admin/pagination";
import { formatDateTime } from "@/lib/format";
import type { SearchParams } from "@/lib/pagination";
import { JOURNAL_REASON_LABEL } from "@/types/inventory";
import type { StockHistoryEntry, StockHistoryPage } from "@/types/report";

type Props = {
  report: StockHistoryPage;
  pathname: string;
  params: SearchParams;
};

function HistoryRow({ entry, showStore }: { entry: StockHistoryEntry; showStore: boolean }) {
  return (
    <tr className="align-top hover:bg-slate-50">
      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDateTime(entry.createdAt)}</td>
      <td className="px-4 py-3">
        {JOURNAL_REASON_LABEL[entry.reason]}
        {entry.orderNumber && <span className="block font-mono text-xs text-slate-500">{entry.orderNumber}</span>}
      </td>
      {showStore && <td className="px-4 py-3">{entry.storeName}</td>}
      <td
        className={`px-4 py-3 text-right font-semibold tabular-nums ${entry.type === "IN" ? "text-emerald-700" : "text-red-600"}`}
      >
        {signedQuantity(entry)}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
        {entry.quantityBefore.toLocaleString("id-ID")} → {entry.quantityAfter.toLocaleString("id-ID")}
      </td>
      <td className="px-4 py-3 text-slate-600">{entry.createdBy ?? "Sistem"}</td>
      <td className="max-w-56 break-words px-4 py-3 text-slate-600">{entry.note ?? "-"}</td>
    </tr>
  );
}

export function StockHistoryTable({ report, pathname, params }: Props) {
  // Semua toko: stok sebelum → sesudah adalah stok toko di baris itu, jadi nama tokonya wajib terlihat.
  const showStore = report.store === null;
  const headClass = "px-4 py-3 font-medium";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <ul className="divide-y divide-slate-100 px-4 md:hidden">
        {report.items.map((entry) => (
          <JournalItem key={entry.id} journal={entry} storeName={showStore ? entry.storeName : undefined} />
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Riwayat stok {report.product.name}</caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th scope="col" className={headClass}>
                Waktu
              </th>
              <th scope="col" className={headClass}>
                Alasan
              </th>
              {showStore && (
                <th scope="col" className={headClass}>
                  Toko
                </th>
              )}
              <th scope="col" className={`${headClass} text-right`}>
                Perubahan
              </th>
              <th scope="col" className={`${headClass} text-right`}>
                {showStore ? "Stok toko" : "Stok"}
              </th>
              <th scope="col" className={headClass}>
                Oleh
              </th>
              <th scope="col" className={headClass}>
                Catatan
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.items.map((entry) => (
              <HistoryRow key={entry.id} entry={entry} showStore={showStore} />
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={report.meta} pathname={pathname} searchParams={params} itemLabel="perubahan" />
    </div>
  );
}
