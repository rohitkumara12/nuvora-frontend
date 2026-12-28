'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ImageOff, PackageX, Plus } from 'lucide-react';
import { getErrorMessage } from '@/lib/api';
import { formatDateTime, formatWeight } from '@/lib/format';
import { useLocationStore } from '../../stores/useLocationStore';
import { useStoreSelection } from '../feature1-sprint1/homepage/useStoreSelection';
import ProductNotice from '../feature1-sprint1/homepage/product-list/ProductNotice';
import ProductDiscountBadge from '../feature1-sprint1/homepage/product-list/ProductDiscountBadge';
import {
  formatPrice,
  getStockColor,
  getStockLabel,
  hasPriceCut,
} from '../feature1-sprint1/homepage/product-list/product-list.utils';
import { isNotFoundError, useProductDetail } from './useProductDetail';
import type { ProductDetailData, ProductImageData } from './product-detail.types';

const sectionClass =
  'mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 pb-16 pt-6 lg:px-12';

const messages = {
  storeError: 'Gagal mendapatkan informasi toko.',
  unavailable:
    'Lokasi Anda berada di luar jangkauan pengiriman Nuvora. Silakan pilih lokasi lain.',
  productError: 'Gagal memuat produk.',
};

function BackLink() {
  return (
    <Link
      href="/products"
      className="inline-flex w-fit items-center gap-1.5 rounded text-sm font-semibold text-[#003C21] hover:underline"
    >
      <ArrowLeft size={16} aria-hidden />
      Kembali ke katalog
    </Link>
  );
}

function DetailCardSkeleton() {
  return (
    <div
      className="grid gap-6 rounded-xl bg-white p-4 sm:p-6 lg:grid-cols-2"
      aria-busy="true"
      aria-label="Memuat produk"
    >
      <div className="aspect-square w-full animate-pulse rounded-lg bg-[#F5F8F3]" />
      <div className="flex flex-col gap-3">
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#F5F8F3]" />
        <div className="h-7 w-2/3 animate-pulse rounded bg-[#F5F8F3]" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-[#F5F8F3]" />
        <div className="h-20 w-full animate-pulse rounded bg-[#F5F8F3]" />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <section className={sectionClass}>
      <div className="h-5 w-40 animate-pulse rounded bg-white" />
      <DetailCardSkeleton />
    </section>
  );
}

function Gallery({ name, images }: { name: string; images: ProductImageData[] }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  if (!current) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-[#F5F8F3] text-[#9CA3AF]">
        <ImageOff size={48} aria-hidden />
        <span className="sr-only">Belum ada foto {name}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- URL bisa dari Supabase atau /api/uploads (dev) */}
        <img src={current.url} alt={name} className="absolute inset-0 size-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((image, i) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Foto ${i + 1}`}
              aria-pressed={i === active}
              className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white ${
                i === active ? 'border-[#003C21]' : 'border-transparent hover:border-[#B7D3BD]'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- lihat foto utama */}
              <img src={image.url} alt="" className="absolute inset-0 size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Price({ product }: { product: ProductDetailData }) {
  const discount = product.discount ?? null;

  if (!hasPriceCut(product.price, discount)) {
    return (
      <p className="text-2xl font-bold text-[#003C21] sm:text-3xl">{formatPrice(product.price)}</p>
    );
  }

  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="text-2xl font-bold text-[#003C21] sm:text-3xl">
        <span className="sr-only">Harga setelah diskon </span>
        {formatPrice(discount.finalPrice)}
      </span>
      <span className="text-base text-[#647067] line-through">
        <span className="sr-only">Harga awal </span>
        {formatPrice(product.price)}
      </span>
    </p>
  );
}

function DiscountInfo({ product }: { product: ProductDetailData }) {
  const discount = product.discount;
  if (!discount) return null;

  const isBuyGet = discount.type === 'BUY_X_GET_Y';
  const buy = discount.buyQty ?? 1;
  const free = discount.freeQty ?? 1;

  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#17251C]">
      <div className="flex flex-wrap items-center gap-2">
        <ProductDiscountBadge discount={discount} size="md" />
        <span className="font-semibold">{discount.name}</span>
      </div>
      {isBuyGet && (
        <p>
          Ambil {buy + free}, bayar {buy}. Potongan dihitung otomatis di keranjang.
        </p>
      )}
      <p className="text-xs text-[#647067]">Berlaku sampai {formatDateTime(discount.endAt)} WIB</p>
    </div>
  );
}

function ProductInfo({ product }: { product: ProductDetailData }) {
  const isSoldOut = !product.isAvailable;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-[#647067]">
          {product.category.name} · {formatWeight(product.weightGram)}
        </p>
        <h1 className="text-xl font-bold leading-tight text-[#17251C] sm:text-2xl lg:text-3xl">
          {product.name}
        </h1>
      </div>

      <Price product={product} />
      <DiscountInfo product={product} />

      <p className={`text-sm font-medium ${getStockColor(product.stock)}`}>
        {getStockLabel(product.stock)}
        <span className="font-normal text-[#647067]"> · {product.store.name}</span>
      </p>

      <button
        type="button"
        disabled={isSoldOut}
        className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#003C21] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#00552F] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#4B5563] sm:w-fit"
      >
        {isSoldOut ? (
          'Stok Habis'
        ) : (
          <>
            <Plus size={16} aria-hidden />
            Tambah ke Keranjang
          </>
        )}
      </button>

      <div className="border-t border-[#E5EDE6] pt-4">
        <h2 className="mb-2 text-base font-semibold text-[#17251C]">Deskripsi</h2>
        <p className="whitespace-pre-line text-sm leading-6 text-[#3F4A43]">{product.description}</p>
      </div>
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-12 text-center">
      <PackageX size={32} className="text-[#9CA3AF]" aria-hidden />
      <p className="font-semibold text-[#17251C]">Produk tidak ditemukan</p>
      <p className="text-sm text-[#647067]">Produk mungkin sudah tidak dijual atau tautannya salah.</p>
      <Link
        href="/products"
        className="mt-1 h-10 rounded-lg bg-[#003C21] px-4 text-sm font-semibold leading-10 text-white hover:bg-[#00552F]"
      >
        Lihat katalog
      </Link>
    </div>
  );
}

function ProductContent({ slug, storeId }: { slug: string; storeId: string }) {
  const { data, isPending, isError, error, refetch } = useProductDetail(slug, storeId);

  if (isPending) return <DetailCardSkeleton />;
  if (isError) {
    if (isNotFoundError(error)) return <NotFoundState />;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-6 text-center text-sm text-[#647067]">
        <p>{getErrorMessage(error, messages.productError)}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="h-10 rounded-lg bg-[#003C21] px-4 text-sm font-semibold text-white hover:bg-[#00552F]"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <article className="grid gap-6 rounded-xl bg-white p-4 sm:p-6 lg:grid-cols-2 lg:gap-10">
      {/* key: galeri kembali ke foto pertama saat produk berganti. */}
      <Gallery key={data.id} name={data.name} images={data.images} />
      <ProductInfo product={data} />
    </article>
  );
}

/** Detail produk publik. Toko mengikuti lokasi pembeli, sama dengan katalog. */
export default function ProductDetail({ slug }: { slug: string }) {
  const { location } = useLocationStore();
  const { data, isPending, isError } = useStoreSelection(location);

  if (isPending) return <ProductDetailSkeleton />;

  return (
    <section className={sectionClass}>
      <BackLink />
      {isError || !data ? (
        <ProductNotice message={messages.storeError} />
      ) : !data.isServiceAvailable ? (
        <ProductNotice message={messages.unavailable} />
      ) : (
        <ProductContent slug={slug} storeId={data.store.id} />
      )}
    </section>
  );
}
