import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NoStoreNotice } from "@/components/admin/no-store-notice";
import { PageHeader } from "@/components/admin/page-header";
import { ReportFilter } from "@/components/admin/reports/report-filter";
import { ReportEmpty, ReportSkeleton } from "@/components/admin/reports/report-states";
import { StatTiles } from "@/components/admin/reports/stat-tiles";
import { StockSummaryTable } from "@/components/admin/reports/stock-summary-table";
import { requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, type SearchParams } from "@/lib/pagination";
import {
  DEFAULT_STOCK_SORT,
  parseStockSummaryFilters,
  REPORT_PAGE_SIZE,
  STOCK_REPORT_PATH,
  toMonthParam,
  toQuery,
} from "@/lib/report";
import { getReportScope } from "@/lib/report-stores";
import { toStockStats } from "@/lib/report-stats";
import type { StockSummaryPage } from "@/types/report";

export const metadata: Metadata = { title: "Laporan Stok" };

export default function StockReportPage({ searchParams }: PageProps<"/admin/reports/stock">) {
  return (
    <>
      <PageHeader title="Laporan Stok" description="Penambahan, pengurangan, dan stok akhir setiap produk per bulan." />
      <Suspense fallback={<ReportSkeleton />}>
        <StockReport searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StockReport({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseStockSummaryFilters(params);
  const scope = await getReportScope({ storeId: filters.storeId, pathname: STOCK_REPORT_PATH, params });
  if ("noStore" in scope) return <NoStoreNotice message={scope.noStore} />;

  const { period, search, page, sortBy, order } = filters;
  const { storeId } = scope;
  const query = { month: toMonthParam(period), storeId, search, page, limit: REPORT_PAGE_SIZE, sortBy, order };
  const report = await serverFetch<StockSummaryPage>(`/admin/reports/stock?${toQuery(query)}`);
  const { meta } = report;

  // ?page= melebihi jumlah halaman (mis. setelah filter berubah) → ke halaman terakhir.
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref(STOCK_REPORT_PATH, params, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const isSorted = sortBy !== DEFAULT_STOCK_SORT.sortBy || order !== DEFAULT_STOCK_SORT.order;
  const hasFilter = ["year", "month", "storeId", "search"].some((key) => firstParam(params[key]));

  return (
    <div className="space-y-4">
      <ReportFilter
        action={STOCK_REPORT_PATH}
        period={period}
        scope={scope}
        search={search}
        searchPlaceholder="Nama produk"
        hidden={isSorted ? { sortBy, order } : undefined}
        resetHref={hasFilter ? STOCK_REPORT_PATH : undefined}
      />
      {meta.total === 0 ? (
        <ReportEmpty message={search ? `Tidak ada produk yang cocok dengan "${search}"` : "Belum ada produk"} />
      ) : (
        <>
          <StatTiles stats={toStockStats(report.totals)} />
          <StockSummaryTable report={report} filters={filters} storeId={storeId} params={params} />
        </>
      )}
    </div>
  );
}
