/** Stok di bawah atau sama dengan angka ini ditandai "Sisa n". */
export const LOW_STOCK = 2;

export function formatPrice(price: number) {
  return `Rp ${price.toLocaleString('id-ID')}`;
}

export function getStockColor(stock: number) {
  if (stock === 0) return 'text-red-600';
  if (stock <= LOW_STOCK) return 'text-amber-600';
  return 'text-[#4D7C0F]';
}

export function getStockLabel(stock: number) {
  if (stock === 0) return 'Stok Habis';
  if (stock <= LOW_STOCK) return `Sisa ${stock}`;
  return '✓ Stok Tersedia';
}
