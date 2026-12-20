'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PackageOpen } from 'lucide-react';
import { getErrorMessage } from '@/lib/api';
import { buildHref, type SearchParams } from '@/lib/pagination';
import { useLocationStore } from '../../stores/useLocationStore';
import { useStoreSelection } from '../feature1-sprint1/homepage/useStoreSelection';
import ProductNotice from '../feature1-sprint1/homepage/product-list/ProductNotice';
import ProductGrid, {
  ProductGridSkeleton,
} from '../feature1-sprint1/homepage/product-list/ProductGrid';
import CatalogToolbar from './CatalogToolbar';
import CatalogPagination from './CatalogPagination';
import { useCatalogFilters, useCatalogProducts } from './useCatalog';
import type { CatalogFilters, CatalogStore } from './catalog.types';

const PAGE_SIZE = 12;
const CATALOG_PATH = '/products';

const sectionClass =
  'mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 pb-16 pt-6 lg:px-12';

const messages = {
  error: 'Gagal mendapatkan informasi toko.',
  unavailable:
    'Lokasi Anda berada di luar jangkauan pengiriman Nuvora. Silakan pilih lokasi lain.',
  productsError: 'Gagal memuat produk.',
};

function CatalogHeader({ storeName }: { storeName?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-xl font-bold leading-tight text-[#003C21] sm:text-2xl lg:text-[32px]">
        Katalog Produk
      </h1>
      {storeName && (
        <p className="text-sm text-[#647067]">
          Stok sesuai <span className="font-semibold text-[#003C21]">{storeName}</span>
        </p>
      )}
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <section className={sectionClass}>
      <CatalogHeader />
      <div className="h-11 w-full animate-pulse rounded-lg bg-white" />
      <ProductGridSkeleton count={PAGE_SIZE} />
    </section>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-white px-6 py-12 text-center">
      <PackageOpen size={32} className="mb-3 text-[#9CA3AF]" aria-hidden />
      <p className="text-sm text-[#647067]">
        {hasFilter
          ? 'Tidak ada produk yang cocok dengan pencarian atau kategori ini.'
          : 'Belum ada produk di toko ini.'}
      </p>
      {hasFilter && (
        <Link
          href={CATALOG_PATH}
          className="mt-3 text-sm font-semibold text-[#003C21] hover:underline"
        >
          Hapus filter
        </Link>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-6 text-center text-sm text-[#647067]">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="h-10 rounded-lg bg-[#003C21] px-4 text-sm font-semibold text-white hover:bg-[#00552F]"
      >
        Coba lagi
      </button>
    </div>
  );
}

interface CatalogContentProps {
  store: CatalogStore;
  filters: CatalogFilters;
  params: SearchParams;
}

function CatalogContent({ store, filters, params }: CatalogContentProps) {
  const router = useRouter();
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useCatalogProducts(store.id, filters, PAGE_SIZE);

  // ?page= melebihi jumlah halaman (mis. URL lama) → ke halaman terakhir.
  useEffect(() => {
    if (data && data.meta.total > 0 && data.meta.page > data.meta.totalPages) {
      const lastPage = data.meta.totalPages;
      router.replace(
        buildHref(CATALOG_PATH, params, { page: lastPage === 1 ? null : lastPage }),
      );
    }
  }, [data, params, router]);

  const hasFilter = Boolean(filters.search || filters.category);

  function renderResults() {
    if (isPending) return <ProductGridSkeleton count={PAGE_SIZE} />;
    if (isError) {
      return (
        <ErrorState
          message={getErrorMessage(error, messages.productsError)}
          onRetry={() => refetch()}
        />
      );
    }
    if (data.items.length === 0) return <EmptyState hasFilter={hasFilter} />;

    return (
      <>
        <div
          aria-busy={isPlaceholderData}
          className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
        >
          <ProductGrid products={data.items} />
        </div>
        <CatalogPagination meta={data.meta} params={params} />
      </>
    );
  }

  return (
    <>
      <CatalogHeader storeName={store.name} />
      <CatalogToolbar filters={filters} params={params} total={data?.meta.total} />
      {renderResults()}
    </>
  );
}

/** Harus dirender di dalam <Suspense> karena membaca filter dari URL. */
export default function Catalog() {
  const { filters, params } = useCatalogFilters();
  const { location } = useLocationStore();
  const { data, isPending, isError } = useStoreSelection(location);

  if (isPending) return <CatalogSkeleton />;

  return (
    <section className={sectionClass}>
      {isError || !data ? (
        <>
          <CatalogHeader />
          <ProductNotice message={messages.error} />
        </>
      ) : !data.isServiceAvailable ? (
        <>
          <CatalogHeader />
          <ProductNotice message={messages.unavailable} />
        </>
      ) : (
        <CatalogContent store={data.store} filters={filters} params={params} />
      )}
    </section>
  );
}
