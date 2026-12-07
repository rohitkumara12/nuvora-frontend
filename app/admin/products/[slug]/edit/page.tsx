import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApiError, requireRole, serverFetch } from "@/lib/dal";
import { getCategoryOptions } from "@/lib/categories";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/products/product-form";
import { FormSkeleton } from "@/components/admin/products/product-form-skeleton";
import type { AdminProductDetail } from "@/types/product";

export const metadata: Metadata = { title: "Ubah Produk" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[slug]/edit">) {
  return (
    <Suspense fallback={<FormSkeleton withHeader />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function getProduct(slug: string) {
  try {
    const { data } = await serverFetch<{ data: AdminProductDetail }>(`/admin/products/${encodeURIComponent(slug)}`);
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

async function EditProduct({ params }: { params: Promise<{ slug: string }> }) {
  await requireRole(["SUPER_ADMIN"]);
  const { slug } = await params;
  const [product, categories] = await Promise.all([getProduct(slug), getCategoryOptions()]);

  return (
    <>
      <Link
        href={`/admin/products/${product.slug}`}
        className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" />
        Kembali ke detail produk
      </Link>
      <PageHeader title="Ubah Produk" description={product.name} />
      {/* key: form di-reset jika data produk berubah setelah disimpan */}
      <ProductForm key={product.updatedAt} mode="edit" product={product} categories={categories} />
    </>
  );
}
