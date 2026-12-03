import type { ProductProps } from './product-list.types';
import { formatPrice } from './product-list.utils';

function CurrentPrice({ price }: { price: number }) {
  return (
    <span className="text-lg font-bold leading-6.5 text-[#003C21]">
      {formatPrice(price)}
    </span>
  );
}

function OriginalPrice({ price }: { price: number | null }) {
  return (
    <span
      className={`text-xs leading-4 text-[#647067] ${price ? 'line-through' : ''}`}
    >
      {price ? formatPrice(price) : 'Harga Pas'}
    </span>
  );
}

export default function ProductPrice({ product }: ProductProps) {
  return (
    <div className="flex flex-col">
      <CurrentPrice price={product.price} />
      <OriginalPrice price={product.originalPrice} />
    </div>
  );
}