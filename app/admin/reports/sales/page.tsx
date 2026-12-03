import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Laporan Penjualan" };

export default function SalesReportPage() {
  return (
    <>
      <PageHeader title="Laporan Penjualan" description="Penjualan per bulan, per kategori, dan per produk." />
      <ComingSoon note="Super Admin dapat memfilter per toko; Store Admin hanya tokonya." />
    </>
  );
}
