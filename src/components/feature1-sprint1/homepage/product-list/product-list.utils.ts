export function formatPrice(price: number) {
  return `Rp ${price.toLocaleString('id-ID')}`;
}

export function getBadgeColor(badge: string) {
  return badge.startsWith('Diskon')
    ? 'bg-red-500 text-white'
    : 'bg-[#EAF7DE] text-[#003C21]';
}

export function getStockColor(stock: number) {
  if (stock === 0) return 'text-red-600';
  if (stock <= 2) return 'text-amber-600';
  return 'text-[#4D7C0F]';
}

export function getStockLabel(stock: number) {
  if (stock === 0) return 'Stok Habis';
  if (stock <= 2) return `Sisa ${stock} pack`;
  return '✓ Stok Tersedia';
}