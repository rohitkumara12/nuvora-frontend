import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Kategori" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title="Kategori" description="Kelola kategori produk." />
      <ComingSoon note="Super Admin: CRUD penuh. Store Admin: hanya bisa melihat (read-only)." />
    </>
  );
}
