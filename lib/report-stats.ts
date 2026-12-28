import type { Stat } from "@/components/admin/reports/stat-tiles";
import type { StockTotals } from "@/types/report";

const number = (value: number) => value.toLocaleString("id-ID");

/** Empat angka stok untuk ringkasan dan halaman riwayat. */
export function toStockStats({ openingStock, totalIn, totalOut, closingStock }: StockTotals): Stat[] {
  return [
    { label: "Stok awal", value: number(openingStock) },
    { label: "Penambahan", value: totalIn > 0 ? `+${number(totalIn)}` : "0" },
    { label: "Pengurangan", value: totalOut > 0 ? `−${number(totalOut)}` : "0" },
    { label: "Stok akhir", value: number(closingStock) },
  ];
}
