import { z } from "zod";
import { firstParam, pageParamSchema, type SearchParams } from "@/lib/pagination";

export const SALES_REPORT_PATH = "/admin/reports/sales";
export const STOCK_REPORT_PATH = "/admin/reports/stock";
export const REPORT_PAGE_SIZE = 10;

export const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const SALES_TABS = [
  { value: "monthly", label: "Bulanan" },
  { value: "categories", label: "Per kategori" },
  { value: "products", label: "Per produk" },
] as const;
export type SalesTab = (typeof SALES_TABS)[number]["value"];
export type BreakdownTab = Exclude<SalesTab, "monthly">;

export type Period = { year: number; month: number };

export const DEFAULT_SALES_SORT = { sortBy: "revenue", order: "desc" } as const;
export const DEFAULT_STOCK_SORT = { sortBy: "name", order: "asc" } as const;

/** Bulan berjalan di WIB. Panggil setelah data request dibaca (cacheComponents). */
export function currentWibMonth(now = new Date()): Period {
  const wib = new Date(now.getTime() + 7 * 3_600_000);
  return { year: wib.getUTCFullYear(), month: wib.getUTCMonth() + 1 };
}

/** { year: 2026, month: 12 } → "Desember 2026" */
export function formatPeriod({ year, month }: Period) {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** { year: 2026, month: 3 } → "2026-03", format yang diterima backend. */
export function toMonthParam({ year, month }: Period) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Tahun ini dan 2 tahun sebelumnya, ditambah tahun dari URL bila di luar itu. */
export function yearOptions(selected: number, current = currentWibMonth().year) {
  return [...new Set([current, current - 1, current - 2, selected])].sort((a, b) => b - a);
}

// Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual.

const storeId = z.uuid().optional().catch(undefined);
const search = z.string().trim().max(100).optional().catch(undefined);

function parsePeriod(params: SearchParams): Period {
  const now = currentWibMonth();
  return {
    year: z.coerce.number().int().min(2020).max(2100).catch(now.year).parse(firstParam(params.year)),
    month: z.coerce.number().int().min(1).max(12).catch(now.month).parse(firstParam(params.month)),
  };
}

const salesFilterSchema = z.object({
  tab: z.enum(["monthly", "categories", "products"]).catch("monthly"),
  page: pageParamSchema,
  storeId,
  search,
  sortBy: z.enum(["revenue", "quantity", "name"]).catch(DEFAULT_SALES_SORT.sortBy),
  order: z.enum(["asc", "desc"]).catch(DEFAULT_SALES_SORT.order),
});

const stockSummaryFilterSchema = z.object({
  page: pageParamSchema,
  storeId,
  search,
  sortBy: z
    .enum(["name", "openingStock", "totalIn", "totalOut", "closingStock"])
    .catch(DEFAULT_STOCK_SORT.sortBy),
  order: z.enum(["asc", "desc"]).catch(DEFAULT_STOCK_SORT.order),
});

const stockHistoryFilterSchema = z.object({
  page: pageParamSchema,
  storeId,
  type: z.enum(["IN", "OUT"]).optional().catch(undefined),
  order: z.enum(["asc", "desc"]).catch("desc"),
});

export type SalesFilters = z.infer<typeof salesFilterSchema> & { period: Period };
export type StockSummaryFilters = z.infer<typeof stockSummaryFilterSchema> & { period: Period };
export type StockHistoryFilters = z.infer<typeof stockHistoryFilterSchema> & { period: Period };

const pick = (params: SearchParams, key: string) => firstParam(params[key]) || undefined;

export function parseSalesFilters(params: SearchParams): SalesFilters {
  const filters = salesFilterSchema.parse({
    tab: pick(params, "tab"),
    page: pick(params, "page"),
    storeId: pick(params, "storeId"),
    search: pick(params, "search"),
    sortBy: pick(params, "sortBy"),
    order: pick(params, "order"),
  });
  return { ...filters, period: parsePeriod(params) };
}

export function parseStockSummaryFilters(params: SearchParams): StockSummaryFilters {
  const filters = stockSummaryFilterSchema.parse({
    page: pick(params, "page"),
    storeId: pick(params, "storeId"),
    search: pick(params, "search"),
    sortBy: pick(params, "sortBy"),
    order: pick(params, "order"),
  });
  return { ...filters, period: parsePeriod(params) };
}

export function parseStockHistoryFilters(params: SearchParams): StockHistoryFilters {
  const filters = stockHistoryFilterSchema.parse({
    page: pick(params, "page"),
    storeId: pick(params, "storeId"),
    type: pick(params, "type"),
    order: pick(params, "order"),
  });
  return { ...filters, period: parsePeriod(params) };
}

/** Query string untuk backend; nilai kosong dilewati. */
export function toQuery(values: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.toString();
}
