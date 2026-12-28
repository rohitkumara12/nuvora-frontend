import { ImageOff } from 'lucide-react';
import ProductDiscountBadge from './ProductDiscountBadge';
import type { ProductProps } from './product-list.types';

function ProductPhoto({ product }: ProductProps) {
  const fade = product.isAvailable ? '' : 'opacity-50 grayscale';

  if (!product.imageUrl) {
    return (
      <span
        className={`absolute inset-0 flex items-center justify-center bg-[#F5F8F3] text-[#9CA3AF] ${fade}`}
      >
        <ImageOff size={32} aria-hidden />
        <span className="sr-only">Belum ada foto {product.name}</span>
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- URL bisa dari Supabase atau /api/uploads (dev)
    <img
      src={product.imageUrl}
      alt={product.name}
      loading="lazy"
      className={`absolute inset-0 size-full object-contain ${fade}`}
    />
  );
}

function SoldOutBadge() {
  return (
    <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">
      Stok Habis
    </span>
  );
}

export default function ProductImage({ product }: ProductProps) {
  return (
    <div className="relative aspect-square w-full bg-white">
      <ProductPhoto product={product} />
      {!product.isAvailable && <SoldOutBadge />}
      {product.discount && (
        <span className="absolute right-2 top-2">
          <ProductDiscountBadge discount={product.discount} />
        </span>
      )}
    </div>
  );
}
