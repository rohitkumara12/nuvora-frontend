import type { ProductProps } from './product-list.types';
import { formatPrice } from './product-list.utils';

export default function ProductPrice({ product }: ProductProps) {
  return (
    <span className="text-lg font-bold leading-6.5 text-[#003C21]">
      {formatPrice(product.price)}
    </span>
  );
}
