'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLocationStore } from '../../../stores/useLocationStore';
import { useCatalogProducts } from '../../catalog/useCatalog';
import { useStoreSelection } from './useStoreSelection';
import ProductHeader from './product-list/ProductHeader';
import ProductGrid, { ProductGridSkeleton } from './product-list/ProductGrid';
import ProductNotice from './product-list/ProductNotice';

/** Jumlah produk terbaru yang ditampilkan di homepage. */
const HOME_PRODUCT_LIMIT = 8;

const sectionClass =
  'mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 pb-16 pt-6 lg:px-12';

const messages = {
  loading: 'Sedang mencari toko Nuvora...',
  error: 'Gagal mendapatkan informasi toko.',
  unavailable:
    'Lokasi Anda berada di luar jangkauan pengiriman Nuvora. Silakan pilih lokasi lain.',
  productsError: 'Gagal memuat produk.',
  empty: 'Belum ada produk di toko ini.',
};

type StoreSelection = ReturnType<typeof useStoreSelection>;

function SeeAllLink() {
  return (
    <Link
      href="/products"
      className="flex items-center gap-1 self-center rounded-lg bg-[#003C21] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#00552F]"
    >
      Lihat Semua Produk
      <ArrowRight size={16} aria-hidden />
    </Link>
  );
}

function HomeProducts({ storeId }: { storeId: string }) {
  const { data, isPending, isError } = useCatalogProducts(
    storeId,
    { page: 1 },
    HOME_PRODUCT_LIMIT,
  );

  if (isPending) return <ProductGridSkeleton count={HOME_PRODUCT_LIMIT} />;
  if (isError) return <ProductNotice message={messages.productsError} />;
  if (data.items.length === 0) return <ProductNotice message={messages.empty} />;

  return (
    <>
      <ProductGrid products={data.items} />
      <SeeAllLink />
    </>
  );
}

function ProductListContent({ data, isPending, isError }: StoreSelection) {
  if (isPending) return <ProductNotice message={messages.loading} />;
  if (isError || !data) return <ProductNotice message={messages.error} />;
  if (!data.isServiceAvailable) {
    return <ProductNotice message={messages.unavailable} />;
  }

  return (
    <>
      <ProductHeader storeName={data.store.name} />
      <HomeProducts storeId={data.store.id} />
    </>
  );
}

export default function ProductList() {
  const { location } = useLocationStore();
  const storeSelection = useStoreSelection(location);

  return (
    <section id="products" className={sectionClass}>
      <ProductListContent {...storeSelection} />
    </section>
  );
}
