import { Suspense } from 'react';
import type { Metadata } from 'next';
import Navbar from '@/src/components/feature1-sprint1/homepage/Navbar';
import LocationBar from '@/src/components/feature1-sprint1/homepage/LocationBar';
import Footer from '@/src/components/feature1-sprint1/homepage/Footer';
import Catalog, { CatalogSkeleton } from '@/src/components/catalog/Catalog';

export const metadata: Metadata = { title: 'Katalog Produk | Nuvora' };

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#EFF9EF]">
      <Navbar />
      <LocationBar />
      <main className="w-full flex-1">
        {/* useSearchParams di Catalog butuh Suspense */}
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
