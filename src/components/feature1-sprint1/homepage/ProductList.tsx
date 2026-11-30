'use client';

import { useLocationStore } from '../../../stores/useLocationStore';
import { useStoreSelection } from './useStoreSelection';
import ProductHeader from './product-list/ProductHeader';
import ProductToolbar from './product-list/ProductToolbar';
import ProductGrid from './product-list/ProductGrid';
import ProductNotice from './product-list/ProductNotice';

const sectionClass =
  'mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 pb-6 pt-6 lg:px-12';

const messages = {
  loading: 'Sedang mencari toko Nuvora...',
  error: 'Gagal mendapatkan informasi toko.',
  unavailable:
    'Lokasi Anda berada di luar jangkauan pengiriman Nuvora. Silakan pilih lokasi lain.',
};

type StoreSelection = ReturnType<typeof useStoreSelection>;

function ProductContent({ storeName }: { storeName: string }) {
  return (
    <>
      <ProductHeader storeName={storeName} />
      <ProductToolbar />
      <ProductGrid />
    </>
  );
}

function ProductListContent({ data, isPending, isError }: StoreSelection) {
  if (isPending) return <ProductNotice message={messages.loading} />;
  if (isError || !data) return <ProductNotice message={messages.error} />;
  if (!data.isServiceAvailable) {
    return <ProductNotice message={messages.unavailable} />;
  }

  return <ProductContent storeName={data.store.name} />;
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