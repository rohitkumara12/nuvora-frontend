import type { CatalogProduct } from '../../../catalog/catalog.types';
import ProductPreview from './ProductPreview';
import type { ProductCardProps } from './product-list.types';

const gridClass = 'grid sm:grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-4';

interface ProductGridProps {
  products: CatalogProduct[];
  onAddToCart?: ProductCardProps['onAddToCart'];
}

export default function ProductGrid({
  products,
  onAddToCart,
}: ProductGridProps) {
  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductPreview
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl bg-white">
      <div className="aspect-square w-full animate-pulse bg-[#F5F8F3]" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-3 w-2/3 animate-pulse rounded bg-[#F5F8F3]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#F5F8F3]" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#F5F8F3]" />
        <div className="mt-3 h-8 w-full animate-pulse rounded-lg bg-[#F5F8F3]" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className={gridClass}
      aria-busy="true"
      aria-label="Memuat produk"
    >
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
  