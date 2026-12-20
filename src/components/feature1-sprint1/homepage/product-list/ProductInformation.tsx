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

function ProductName({ name }: { name: string }) {
  return (
    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#17251C] lg:min-h-0 lg:truncate lg:text-base lg:leading-6">
      {name}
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
      <ProductName name={product.name} />
      <ProductStock stock={product.stock} />
    </div>
  );
}
