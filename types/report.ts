import type { Paginated } from "@/lib/pagination";
import type { StockJournal } from "@/types/inventory";

/** null = semua toko (hanya Super Admin). */
export type ReportStore = { id: string; name: string } | null;

export type SalesTotals = {
  orderCount: number;
  /** Harga kotor sebelum diskon. */
  grossSales: number;
  discountTotal: number;
  netSales: number;
  /** Ongkir setelah voucher ongkir. */
  shippingTotal: number;
  /** Yang dibayar pembeli: penjualan bersih + ongkir. */
  total: number;
};

export type SalesMonth = SalesTotals & { month: number };

/** GET /admin/reports/sales/monthly (`months` selalu 12 baris). */
export type MonthlySales = { year: number; store: ReportStore; months: SalesMonth[]; totals: SalesTotals };

/** Baris GET /admin/reports/sales/categories dan /products. */
export type SalesBreakdownRow = {
  id: number | string;
  name: string;
  /** Hanya di laporan produk. */
  categoryName?: string;
  orderCount: number;
  /** Termasuk unit gratis. */
  quantity: number;
  freeQuantity: number;
  discount: number;
  revenue: number;
};

export type StockTotals = { openingStock: number; totalIn: number; totalOut: number; closingStock: number };

export type StockSummaryRow = StockTotals & { id: string; name: string; categoryName: string };

/** GET /admin/reports/stock. `totals` = semua halaman, bukan hanya baris yang tampil. */
export type StockSummaryPage = Paginated<StockSummaryRow> & { store: ReportStore; totals: StockTotals };

export type StockHistoryEntry = StockJournal & { orderNumber: string | null; storeName: string };

/** GET /admin/reports/stock/:productId. */
export type StockHistoryPage = Paginated<StockHistoryEntry> & {
  product: { id: string; name: string; categoryName: string };
  store: ReportStore;
  summary: StockTotals;
};
