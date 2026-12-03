import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Produk" };

export default function ProductsPage() {
  return (
    <>
      <PageHeader title="Produk" description="Kelola produk dan foto produk." />
      <ComingSoon note="Super Admin: CRUD penuh. Store Admin: hanya bisa melihat (read-only)." />
    </>
  );
}
