import { Plus } from 'lucide-react';
import ProductPrice from './ProductPrice';
import type { ProductCardProps } from './product-list.types';

function AddProductButton({ product, onAddToCart }: ProductCardProps) {
  const isSoldOut = !product.isAvailable;

  return (
    <button
      type="button"
      disabled={isSoldOut}
      onClick={() => onAddToCart?.(product)}
      aria-label={
        isSoldOut
          ? `${product.name} stok habis`
          : `Tambah ${product.name} ke keranjang`
      }
      className="flex h-10 w-full items-center justify-center gap-1 rounded-lg bg-[#003C21] px-3 text-xs font-semibold leading-4 text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#00552F] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#4B5563] disabled:shadow-none sm:h-8 sm:w-fit"
    >
      {isSoldOut ? (
        'Stok Habis'
      ) : (
        <>
          <Plus size={12} aria-hidden />
          Tambah
        </>
      )}
    </button>
  );
}

export default function ProductActions(props: ProductCardProps) {
  return (
    <div className="mt-3 flex flex-col items-start justify-between gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
      <ProductPrice product={props.product} />
      <AddProductButton {...props} />
    </div>
  );
}
