import { Suspense } from 'react';
import type { Metadata } from 'next';
import Navbar from '@/src/components/feature1-sprint1/homepage/Navbar';
import LocationBar from '@/src/components/feature1-sprint1/homepage/LocationBar';
import Footer from '@/src/components/feature1-sprint1/homepage/Footer';
import ProductDetail, {
  ProductDetailSkeleton,
} from '@/src/components/product-detail/ProductDetail';

export const metadata: Metadata = { title: 'Detail Produk | Nuvora' };

export default function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#EFF9EF]">
      <Navbar />
      <LocationBar />
      <main className="w-full flex-1">
        {/* params dibaca di dalam Suspense (Cache Components), sama dengan /admin/products/[slug]. */}
        <Suspense fallback={<ProductDetailSkeleton />}>
          <ProductDetailRoute params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

async function ProductDetailRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}
