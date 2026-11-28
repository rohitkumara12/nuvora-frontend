'use client';

import Image from 'next/image';
import { BadgeCheck, Package, Plus } from 'lucide-react';
import { useLocationStore } from '../../../stores/useLocationStore';
import { useStoreSelection } from './useStoreSelection';

const products = [
  {
    id: 1,
    name: 'Bayam Hijau Hidroponik',
    description: 'Pack 250 gram • Hidroponik',
    image: '/spinach.jpg',
    price: 12500,
    originalPrice: 15000,
    badge: 'Panen Pagi',
    secondaryBadge: 'Organik',
    stock: 20,
  },
  {
    id: 2,
    name: 'Alpukat Mentega Super',
    description: '1 kg (3–4 buah)',
    image: '/avocado.jpg',
    price: 34000,
    originalPrice: 42500,
    badge: 'Diskon 20%',
    secondaryBadge: 'Grade A',
    stock: 15,
  },
  {
    id: 3,
    name: 'Daging Sapi Tenderloin Lokal',
    description: 'Pack 500 gram • Potongan Segar',
    image: '/beef.jpg',
    price: 89000,
    originalPrice: 109900,
    badge: 'Sehat & Higienis',
    stock: 10,
  },
  {
    id: 4,
    name: 'Apel Fuji Wangi Manis',
    description: '1 kg (4–5 buah)',
    image: '/apple.jpg',
    price: 38000,
    originalPrice: 45000,
    badge: 'Manis Segar',
    stock: 25,
  },
  {
    id: 5,
    name: 'Telur Ayam Kampung Asli',
    description: 'Isi 10 butir • Tray Ramah Lingkungan',
    image: '/eggs.jpg',
    price: 28500,
    originalPrice: 35000,
    badge: 'Bebas Hormon',
    stock: 30,
  },
  {
    id: 6,
    name: 'Wortel Manis Brastagi',
    description: 'Pack 500 gram • Brastagi Super',
    image: '/carrot.jpg',
    price: 14000,
    originalPrice: null,
    badge: 'Panen Segar',
    stock: 20,
  },
  {
    id: 7,
    name: 'Salmon Fillet Fresh Cut',
    description: '200 gram • Sashimi Grade',
    image: '/salmon.jpg',
    price: 59500,
    originalPrice: 70000,
    badge: 'Diskon 15%',
    stock: 2,
  },
  {
    id: 8,
    name: 'Tomat Cherry Manis Hidroponik',
    description: 'Pack 250 gram • Siap Konsumsi',
    image: '/tomato.jpg',
    price: 16500,
    originalPrice: 19000,
    badge: 'Organik Lembang',
    stock: 18,
  },
];

type Product = (typeof products)[number];

const formatPrice = (price: number) => `Rp ${price.toLocaleString('id-ID')}`;

function ProductHeader({ storeName }: { storeName: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-[#003C21]">
        <BadgeCheck size={24} className="shrink-0" />
        <h2 className="text-xl font-bold leading-tight sm:text-2xl lg:text-[32px]">
          Produk Pilihan di Toko Terdekat
        </h2>
      </div>
      <p className="text-sm text-[#647067]">
        Menampilkan produk segar yang tersedia di{' '}
        <span className="font-semibold text-[#003C21]">{storeName}.</span> Stok
        diperbarui otomatis.
      </p>
    </div>
  );
}

function ProductToolbar() {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-xl bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-1 rounded-full bg-[#EAF7DE] px-3 py-1.5 text-xs font-semibold text-[#003C21]">
        <Package size={14} />
        <span>142 Produk Tersedia</span>
      </div>
      <select
        aria-label="Urutkan produk"
        disabled
        className="rounded-lg bg-[#F5F8F3] px-3 py-2 text-xs font-medium text-[#003C21]"
      >
        <option>Urutkan: Paling Populer</option>
      </select>
    </div>
  );
}

function ProductImage({ product }: { product: Product }) {
  return (
    <div className="relative aspect-square w-full bg-white">
      <Image
        src={product.image}
        alt={product.name}
        fill
        className="object-contain"
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 284px"
      />
      <span
        className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${product.badge.startsWith('Diskon') ? 'bg-red-500 text-white' : 'bg-[#EAF7DE] text-[#003C21]'}`}
      >
        {product.badge}
      </span>
      {product.secondaryBadge && (
        <span className="absolute right-2 top-2 rounded-full bg-[#EAF7DE] px-2 py-0.5 text-[10px] font-semibold text-[#003C21]">
          {product.secondaryBadge}
        </span>
      )}
    </div>
  );
}

function ProductInformation({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="truncate text-xs leading-4 text-[#647067]">
        {product.description}
      </p>
      <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#17251C] lg:min-h-0 lg:truncate lg:text-base lg:leading-6">
        {product.name}
      </h3>
      <p
        className={`text-xs font-medium leading-4 ${product.stock === 0 ? 'text-red-600' : product.stock <= 2 ? 'text-amber-600' : 'text-[#4D7C0F]'}`}
      >
        {product.stock === 0
          ? 'Stok Habis'
          : product.stock <= 2
            ? `Sisa ${product.stock} pack`
            : '✓ Stok Tersedia'}
      </p>
    </div>
  );
}

function ProductPrice({ product }: { product: Product }) {
  return (
    <div className="flex flex-col">
      <span className="text-lg font-bold leading-[26px] text-[#003C21]">
        {formatPrice(product.price)}
      </span>
      <span
        className={`text-xs leading-4 text-[#647067] ${product.originalPrice ? 'line-through' : ''}`}
      >
        {product.originalPrice
          ? formatPrice(product.originalPrice)
          : 'Harga Pas'}
      </span>
    </div>
  );
}

function ProductActions({ product }: { product: Product }) {
  return (
    <div className="mt-3 flex flex-col items-start justify-between gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
      <ProductPrice product={product} />
      <button
        type="button"
        disabled
        title="Fitur keranjang belum terintegrasi"
        className="flex w-full items-center justify-center gap-1 rounded-lg bg-[#003C21] px-3 py-1.5 text-xs font-semibold leading-4 text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:w-fit"
      >
        <Plus size={12} />
        Tambah
      </button>
    </div>
  );
}

function ProductPreview({ product }: { product: Product }) {
  return (
    <article className="min-w-0 overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <ProductImage product={product} />
      <div className="flex min-h-[150px] flex-col justify-between p-3">
        <ProductInformation product={product} />
        <ProductActions product={product} />
      </div>
    </article>
  );
}

function ProductNotice({ message }: { message: string }) {
  return (
    <div className="rounded-xl bg-white p-6 text-center text-sm text-[#647067]">
      {message}
    </div>
  );
}

export default function ProductList() {
  const { location } = useLocationStore();
  const { data, isPending, isError } = useStoreSelection(location);

  return (
    <section
      id="products"
      className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 pb-6 pt-6 lg:px-12"
    >
      {isPending ? (
        <ProductNotice message="Sedang mencari toko Nuvora..." />
      ) : isError || !data ? (
        <ProductNotice message="Gagal mendapatkan informasi toko." />
      ) : !data.isServiceAvailable ? (
        <ProductNotice message="Lokasi Anda berada di luar jangkauan pengiriman Nuvora. Silakan pilih lokasi lain." />
      ) : (
        <>
          <ProductHeader storeName={data.store.name} />
          <ProductToolbar />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductPreview key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}