import type { ProductDiscount } from '../../../catalog/catalog.types';
import { getDiscountLabel } from './product-list.utils';

const sizeClass = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

interface ProductDiscountBadgeProps {
  discount: ProductDiscount;
  size?: keyof typeof sizeClass;
}

/** Badge diskon produk: persen/nominal (DIRECT) atau "Beli X Gratis Y". */
export default function ProductDiscountBadge({
  discount,
  size = 'sm',
}: ProductDiscountBadgeProps) {
  // amber-700 & hijau tua: kontras teks putih ≥ 4,5:1.
  const color =
    discount.type === 'BUY_X_GET_Y' ? 'bg-[#003C21]' : 'bg-amber-700';

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full font-semibold text-white ${color} ${sizeClass[size]}`}
    >
      <span className="sr-only">Diskon: </span>
      {getDiscountLabel(discount)}
    </span>
  );
}
