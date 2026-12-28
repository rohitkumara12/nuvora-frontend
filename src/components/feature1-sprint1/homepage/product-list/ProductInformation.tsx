import Link from 'next/link';
import { formatWeight } from '@/lib/format';
import type { ProductProps } from './product-list.types';
import { getStockColor, getStockLabel } from './product-list.utils';

function ProductMeta({ product }: ProductProps) {
  return (
    <p className="truncate text-xs leading-4 text-[#647067]">
      {product.category.name} · {formatWeight(product.weightGram)}
    </p>
  );
}

function ProductName({ name, slug }: { name: string; slug: string }) {
  return (
    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#17251C] lg:min-h-0 lg:truncate lg:text-base lg:leading-6">
      <Link
        href={`/products/${encodeURIComponent(slug)}`}
        className="rounded hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003C21]"
      >
        {name}
      </Link>
    </h3>
  );
}

function ProductStock({ stock }: { stock: number }) {
  return (
    <p className={`text-xs font-medium leading-4 ${getStockColor(stock)}`}>
      {getStockLabel(stock)}
    </p>
  );
}

export default function ProductInformation({ product }: ProductProps) {
  return (
    <div className="flex flex-col gap-1">
      <ProductMeta product={product} />
      <ProductName name={product.name} slug={product.slug} />
      <ProductStock stock={product.stock} />
    </div>
  );
}
