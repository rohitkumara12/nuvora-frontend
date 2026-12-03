import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Inventori" };

export default function InventoryPage() {
  return (
    <>
      <PageHeader title="Inventori" description="Kelola stok produk per toko. Setiap perubahan stok dicatat di jurnal." />
      <ComingSoon note="Super Admin memilih toko terlebih dahulu; Store Admin otomatis terkunci ke tokonya." />
    </>
  );
}
