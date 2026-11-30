import ProductImage from './ProductImage';
import ProductInformation from './ProductInformation';
import ProductActions from './ProductActions';
import type { ProductProps } from './product-list.types';

export default function ProductPreview({ product }: ProductProps) {
  return (
    <article className="min-w-0 overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <ProductImage product={product} />
      <div className="flex min-h-37.5 flex-col justify-between p-3">
        <ProductInformation product={product} />
        <ProductActions product={product} />
      </div>
    </article>
  );
}