import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Pesanan" };

export default function OrdersPage() {
  return (
    <>
      <PageHeader title="Pesanan" description="Lihat pesanan, konfirmasi pembayaran, kirim, atau batalkan pesanan." />
      <ComingSoon note="Super Admin dapat memfilter per toko; Store Admin hanya melihat pesanan tokonya." />
    </>
  );
}
