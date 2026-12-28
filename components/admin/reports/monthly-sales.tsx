import { serverFetch } from "@/lib/dal";
import { formatRupiah } from "@/lib/format";
import type { SearchParams } from "@/lib/pagination";
import { toQuery } from "@/lib/report";
import type { MonthlySales as MonthlySalesReport } from "@/types/report";
import { MonthlySalesChart } from "./monthly-sales-chart";
import { MonthlySalesTable } from "./monthly-sales-table";
import { ReportEmpty } from "./report-states";
import { StatTiles } from "./stat-tiles";

type Props = { year: number; storeId?: string; params: SearchParams };

/** Isi tab Bulanan: 12 bulan dalam satu tahun. */
export async function MonthlySales({ year, storeId, params }: Props) {
  const { data: report } = await serverFetch<{ data: MonthlySalesReport }>(
    `/admin/reports/sales/monthly?${toQuery({ year, storeId })}`,
  );
  const { totals } = report;

  if (totals.orderCount === 0) {
    return (
      <ReportEmpty
        message={`Belum ada pesanan selesai di tahun ${year}`}
        hint="Laporan hanya menghitung pesanan yang sudah dikonfirmasi pembeli."
      />
    );
  }

  return (
    <>
      <StatTiles
        stats={[
          { label: "Penjualan bersih", value: formatRupiah(totals.netSales), hint: "Setelah diskon" },
          { label: "Pesanan selesai", value: totals.orderCount.toLocaleString("id-ID") },
          { label: "Ongkir", value: formatRupiah(totals.shippingTotal) },
          { label: "Total diterima", value: formatRupiah(totals.total), hint: "Termasuk ongkir" },
        ]}
      />
      <MonthlySalesChart year={year} months={report.months} />
      <MonthlySalesTable report={report} params={params} />
    </>
  );
}
