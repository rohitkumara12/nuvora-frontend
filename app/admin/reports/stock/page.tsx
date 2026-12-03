import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Laporan Stok" };

export default function StockReportPage() {
  return (
    <>
      <PageHeader title="Laporan Stok" description="Ringkasan dan detail perubahan stok per bulan." />
      <ComingSoon note="Super Admin dapat memfilter per toko; Store Admin hanya tokonya." />
    </>
  );
}
