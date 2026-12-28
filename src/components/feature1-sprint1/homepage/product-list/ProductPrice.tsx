import type { ProductProps } from './product-list.types';
import { formatPrice, hasPriceCut } from './product-list.utils';

export default function ProductPrice({ product }: ProductProps) {
  // `?? null`: backend lama belum mengirim field discount.
  const discount = product.discount ?? null;

  if (!hasPriceCut(product.price, discount)) {
    return (
      <span className="text-lg font-bold leading-6.5 text-[#003C21]">
        {formatPrice(product.price)}
      </span>
    );
  }

  return (
    <span className="flex flex-col leading-tight">
      <span className="text-lg font-bold text-[#003C21]">
        <span className="sr-only">Harga setelah diskon </span>
        {formatPrice(discount.finalPrice)}
      </span>
      <span className="text-xs text-[#647067] line-through">
        <span className="sr-only">Harga awal </span>
        {formatPrice(product.price)}
      </span>
    </span>
  );
}
