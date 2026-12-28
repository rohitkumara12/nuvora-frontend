import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { JOURNAL_REASON_LABEL, type StockJournal } from "@/types/inventory";

export function signedQuantity(journal: StockJournal) {
  return `${journal.type === "IN" ? "+" : "−"}${journal.quantity.toLocaleString("id-ID")}`;
}

/** Satu baris jurnal lengkap. `storeName` diisi bila daftarnya memuat beberapa toko. */
export function JournalItem({ journal, storeName }: { journal: StockJournal; storeName?: string }) {
  const isIn = journal.type === "IN";

  return (
    <li className="flex gap-3 py-3">
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
          isIn ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
        }`}
      >
        {isIn ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="text-sm font-medium">{JOURNAL_REASON_LABEL[journal.reason]}</p>
          <p className={`text-sm font-semibold tabular-nums ${isIn ? "text-emerald-700" : "text-red-600"}`}>
            {signedQuantity(journal)}
          </p>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {journal.quantityBefore.toLocaleString("id-ID")} → {journal.quantityAfter.toLocaleString("id-ID")} ·{" "}
          {formatDateTime(journal.createdAt)}
          {journal.createdBy && ` · ${journal.createdBy}`}
        </p>
        {storeName && <p className="mt-0.5 text-xs text-slate-500">{storeName}</p>}
        {journal.note && <p className="mt-1 break-words text-xs text-slate-600">{journal.note}</p>}
      </div>
    </li>
  );
}

/** Ringkasan perubahan terakhir di baris inventori. */
export function LastChange({ journal }: { journal: StockJournal | null }) {
  if (!journal) return <p className="text-sm text-slate-400">Belum ada perubahan</p>;

  const isIn = journal.type === "IN";
  return (
    <div className="min-w-0">
      <p className="text-sm">
        <span className={`font-semibold tabular-nums ${isIn ? "text-emerald-700" : "text-red-600"}`}>
          {signedQuantity(journal)}
        </span>{" "}
        <span className="text-slate-700">{JOURNAL_REASON_LABEL[journal.reason]}</span>
      </p>
      <p className="truncate text-xs text-slate-500">
        {formatDateTime(journal.createdAt)}
        {journal.createdBy && ` · ${journal.createdBy}`}
      </p>
    </div>
  );
}
