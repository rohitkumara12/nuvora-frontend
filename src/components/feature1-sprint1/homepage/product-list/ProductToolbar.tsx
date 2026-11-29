import { Package } from 'lucide-react';

function ProductCount() {
  return (
    <div className="flex items-center gap-1 rounded-full bg-[#EAF7DE] px-3 py-1.5 text-xs font-semibold text-[#003C21]">
      <Package size={14} />
      <span>142 Produk Tersedia</span>
    </div>
  );
}

function ProductSort() {
  return (
    <select
      aria-label="Urutkan produk"
      disabled
      className="rounded-lg bg-[#F5F8F3] px-3 py-2 text-xs font-medium text-[#003C21]"
    >
      <option>Urutkan: Paling Populer</option>
    </select>
  );
}

export default function ProductToolbar() {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-xl bg-white p-4 sm:flex-row sm:items-center">
      <ProductCount />
      <ProductSort />
    </div>
  );
}