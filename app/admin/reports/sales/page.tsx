import { Suspense } from "react";
import type { Metadata } from "next";
import { NoStoreNotice } from "@/components/admin/no-store-notice";
import { PageHeader } from "@/components/admin/page-header";
import { MonthlySales } from "@/components/admin/reports/monthly-sales";
import { ReportFilter } from "@/components/admin/reports/report-filter";
import { ReportSkeleton } from "@/components/admin/reports/report-states";
import { ReportTabs } from "@/components/admin/reports/report-tabs";
import { SalesBreakdown } from "@/components/admin/reports/sales-breakdown";
import { requireAdmin } from "@/lib/dal";
import { buildHref, firstParam, type SearchParams } from "@/lib/pagination";
import { DEFAULT_SALES_SORT, parseSalesFilters, SALES_REPORT_PATH, type SalesFilters } from "@/lib/report";
import { getReportScope, type ReportScope } from "@/lib/report-stores";

export const metadata: Metadata = { title: "Laporan Penjualan" };

export default function SalesReportPage({ searchParams }: PageProps<"/admin/reports/sales">) {
  return (
    <>
      <PageHeader title="Laporan Penjualan" description="Pesanan selesai per bulan, per kategori, dan per produk." />
      <Suspense fallback={<ReportSkeleton />}>
        <SalesReport searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SalesReport({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseSalesFilters(params);
  const scope = await getReportScope({ storeId: filters.storeId, pathname: SALES_REPORT_PATH, params });
  if ("noStore" in scope) return <NoStoreNotice message={scope.noStore} />;

  const { tab, period } = filters;
  return (
    <div className="space-y-4">
      <ReportTabs active={tab} params={params} />
      <SalesFilter filters={filters} scope={scope} params={params} />
      {tab === "monthly" ? (
        <MonthlySales year={period.year} storeId={scope.storeId} params={params} />
      ) : (
        <SalesBreakdown tab={tab} filters={filters} storeId={scope.storeId} params={params} />
      )}
    </div>
  );
}

type SalesFilterProps = { filters: SalesFilters; scope: ReportScope; params: SearchParams };

function SalesFilter({ filters, scope, params }: SalesFilterProps) {
  const { tab, period, search, sortBy, order } = filters;
  const isMonthly = tab === "monthly";
  const isSorted = sortBy !== DEFAULT_SALES_SORT.sortBy || order !== DEFAULT_SALES_SORT.order;
  const hasFilter = ["year", "month", "storeId", "search"].some((key) => firstParam(params[key]));

  return (
    <ReportFilter
      action={SALES_REPORT_PATH}
      period={period}
      showMonth={!isMonthly}
      scope={scope}
      search={search}
      searchPlaceholder={isMonthly ? undefined : tab === "categories" ? "Nama kategori" : "Nama produk"}
      hidden={isMonthly ? { month: firstParam(params.month) } : { tab, ...(isSorted && { sortBy, order }) }}
      resetHref={hasFilter ? buildHref(SALES_REPORT_PATH, {}, { tab: isMonthly ? null : tab }) : undefined}
    />
  );
}
