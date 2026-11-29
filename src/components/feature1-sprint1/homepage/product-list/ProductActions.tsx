import { Plus } from 'lucide-react';
import ProductPrice from './ProductPrice';
import type { ProductProps } from './product-list.types';

function AddProductButton() {
  return (
    <button
      type="button"
      disabled
      title="Fitur keranjang belum terintegrasi"
      className="flex w-full items-center justify-center gap-1 rounded-lg bg-[#003C21] px-3 py-1.5 text-xs font-semibold leading-4 text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:w-fit"
    >
      <Plus size={12} />
      Tambah
    </button>
  );
}

export default function ProductActions({ product }: ProductProps) {
  return (
    <div className="mt-3 flex flex-col items-start justify-between gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
      <ProductPrice product={product} />
      <AddProductButton />
    </div>
  );
}