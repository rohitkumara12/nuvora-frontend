import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/dal";
import { getCategoryOptions } from "@/lib/categories";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/products/product-form";
import { FormSkeleton } from "@/components/admin/products/product-form-skeleton";

export const metadata: Metadata = { title: "Tambah Produk" };

export default function NewProductPage() {
  return (
    <>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        Kembali ke produk
      </Link>
      <PageHeader title="Tambah Produk" description="Produk baru langsung tersedia di semua toko dengan stok 0." />
      <Suspense fallback={<FormSkeleton />}>
        <NewProductForm />
      </Suspense>
    </>
  );
}

async function NewProductForm() {
  await requireRole(["SUPER_ADMIN"]);
  const categories = await getCategoryOptions();
  return <ProductForm mode="create" categories={categories} />;
}
