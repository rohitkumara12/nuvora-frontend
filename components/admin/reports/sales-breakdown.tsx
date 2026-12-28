import { redirect } from "next/navigation";
import { serverFetch } from "@/lib/dal";
import { buildHref, type Paginated, type SearchParams } from "@/lib/pagination";
import {
  DEFAULT_SALES_SORT,
  formatPeriod,
  REPORT_PAGE_SIZE,
  SALES_REPORT_PATH,
  toMonthParam,
  toQuery,
  type BreakdownTab,
  type SalesFilters,
} from "@/lib/report";
import type { SalesBreakdownRow } from "@/types/report";
import { ReportEmpty } from "./report-states";
import { SalesBreakdownTable } from "./sales-breakdown-table";
import { SalesRankingChart } from "./sales-ranking-chart";

const TOP_COUNT = 10;
const NOUN: Record<BreakdownTab, string> = { categories: "kategori", products: "produk" };

type Props = { tab: BreakdownTab; filters: SalesFilters; storeId?: string; params: SearchParams };

/** Isi tab Per kategori dan Per produk: satu bulan. */
export async function SalesBreakdown({ tab, filters, storeId, params }: Props) {
  const { period, search, page, sortBy, order } = filters;
  const noun = NOUN[tab];
  const load = (query: Record<string, string | number>) =>
    serverFetch<Paginated<SalesBreakdownRow>>(
      `/admin/reports/sales/${tab}?${toQuery({ month: toMonthParam(period), storeId, search, ...query })}`,
    );

  // Grafik selalu pendapatan tertinggi, tidak ikut urutan dan halaman tabel.
  const [report, top] = await Promise.all([
    load({ page, limit: REPORT_PAGE_SIZE, sortBy, order }),
    load({ limit: TOP_COUNT, ...DEFAULT_SALES_SORT }),
  ]);
  const { meta } = report;

  if (meta.total === 0) {
    return (
      <ReportEmpty
        message={
          search
            ? `Tidak ada ${noun} yang cocok dengan "${search}" di ${formatPeriod(period)}`
            : `Belum ada pesanan selesai di ${formatPeriod(period)}`
        }
      />
    );
  }
  // ?page= melebihi jumlah halaman (mis. setelah filter berubah) → ke halaman terakhir.
  if (meta.page > meta.totalPages) {
    redirect(buildHref(SALES_REPORT_PATH, params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const title =
    top.meta.total > TOP_COUNT
      ? `${TOP_COUNT} ${noun} dengan pendapatan tertinggi, ${formatPeriod(period)}`
      : `Pendapatan per ${noun}, ${formatPeriod(period)}`;

  return (
    <>
      <SalesRankingChart title={title} rows={top.items} />
      <SalesBreakdownTable report={report} filters={filters} params={params} noun={noun} />
      <p className="text-xs text-slate-500">
        Pendapatan sudah dikurangi diskon produk. Diskon minimal belanja dan voucher memotong seluruh pesanan, jadi tidak
        dibagi ke {noun}.
      </p>
    </>
  );
}
