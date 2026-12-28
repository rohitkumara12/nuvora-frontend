import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { NoStoreNotice } from "@/components/admin/no-store-notice";
import { PageHeader } from "@/components/admin/page-header";
import { FilterSelect, ReportFilter } from "@/components/admin/reports/report-filter";
import { ReportEmpty, ReportSkeleton } from "@/components/admin/reports/report-states";
import { StatTiles } from "@/components/admin/reports/stat-tiles";
import { StockHistoryTable } from "@/components/admin/reports/stock-history-table";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, firstParam, type SearchParams } from "@/lib/pagination";
import {
  formatPeriod,
  parseStockHistoryFilters,
  REPORT_PAGE_SIZE,
  STOCK_REPORT_PATH,
  toMonthParam,
  toQuery,
  type StockHistoryFilters,
} from "@/lib/report";
import { toStockStats } from "@/lib/report-stats";
import { getReportScope } from "@/lib/report-stores";
import type { StockHistoryPage } from "@/types/report";

export const metadata: Metadata = { title: "Riwayat Stok Produk" };

const HISTORY_LABEL = { IN: "penambahan", OUT: "pengurangan" } as const;

export default function StockHistoryReportPage({
  params,
  searchParams,
}: PageProps<"/admin/reports/stock/[productId]">) {
  return (
    <Suspense fallback={<ReportSkeleton />}>
      <StockHistoryReport params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function getHistory(productId: string, storeId: string | undefined, filters: StockHistoryFilters) {
  const { period, type, order, page } = filters;
  const query = toQuery({ month: toMonthParam(period), storeId, type, order, page, limit: REPORT_PAGE_SIZE });
  try {
    return await serverFetch<StockHistoryPage>(`/admin/reports/stock/${productId}?${query}`);
  } catch (error) {
    // Toko sudah dicek di getReportScope, jadi 404 berarti produknya tidak ada.
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

type ReportProps = { params: Promise<{ productId: string }>; searchParams: Promise<SearchParams> };

async function StockHistoryReport({ params, searchParams }: ReportProps) {
  await requireAdmin();
  const { productId } = await params;
  if (!z.uuid().safeParse(productId).success) notFound();

  const query = await searchParams;
  const filters = parseStockHistoryFilters(query);
  const pathname = `${STOCK_REPORT_PATH}/${productId}`;
  const scope = await getReportScope({ storeId: filters.storeId, pathname, params: query });
  if ("noStore" in scope) return <NoStoreNotice message={scope.noStore} />;

  const { period, type, order } = filters;
  const report = await getHistory(productId, scope.storeId, filters);
  const { meta, product } = report;
  if (meta.total > 0 && meta.page > meta.totalPages) {
    redirect(buildHref(pathname, query, { page: meta.totalPages === 1 ? null : meta.totalPages }));
  }

  const hasFilter = ["year", "month", "storeId", "type", "order"].some((key) => firstParam(query[key]));

  return (
    <>
      <Link
        href={`${STOCK_REPORT_PATH}?${toQuery({ ...period, storeId: scope.storeId })}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Kembali ke laporan stok
      </Link>
      <PageHeader
        title={product.name}
        description={`${product.categoryName} · ${formatPeriod(period)} · ${scope.storeLabel}`}
      />
      <div className="space-y-4">
        <ReportFilter
          action={pathname}
          period={period}
          scope={scope}
          extraKey={`${type}|${order}`}
          resetHref={hasFilter ? pathname : undefined}
        >
          <HistoryFilters type={type} order={order} />
        </ReportFilter>
        <StatTiles stats={toStockStats(report.summary)} />
        {meta.total === 0 ? (
          <ReportEmpty message={`Tidak ada ${type ? HISTORY_LABEL[type] : "perubahan"} stok di ${formatPeriod(period)}`} />
        ) : (
          <StockHistoryTable report={report} pathname={pathname} params={query} />
        )}
      </div>
    </>
  );
}

function HistoryFilters({ type, order }: Pick<StockHistoryFilters, "type" | "order">) {
  return (
    <>
      <FilterSelect
        label="Jenis"
        name="type"
        defaultValue={type ?? ""}
        options={[
          { value: "", label: "Semua" },
          { value: "IN", label: "Penambahan" },
          { value: "OUT", label: "Pengurangan" },
        ]}
        className="sm:w-36"
      />
      <FilterSelect
        label="Urutkan"
        name="order"
        defaultValue={order}
        options={[
          { value: "desc", label: "Terbaru" },
          { value: "asc", label: "Terlama" },
        ]}
        className="sm:w-32"
      />
    </>
  );
}
