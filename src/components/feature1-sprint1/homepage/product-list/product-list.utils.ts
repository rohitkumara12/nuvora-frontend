import type { ProductDiscount } from '../../../catalog/catalog.types';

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

/** "-10%", "Hemat Rp 5.000", atau "Beli 1 Gratis 1". */
export function getDiscountLabel(discount: ProductDiscount) {
  if (discount.type === 'BUY_X_GET_Y') {
    return `Beli ${discount.buyQty ?? 1} Gratis ${discount.freeQty ?? 1}`;
  }
  if (discount.valueType === 'PERCENTAGE') return `-${discount.value}%`;
  return `Hemat ${formatPrice(discount.value ?? 0)}`;
}

/** Harga dicoret hanya untuk DIRECT yang benar-benar menurunkan harga. */
export function hasPriceCut(
  price: number,
  discount: ProductDiscount | null | undefined,
): discount is ProductDiscount {
  return discount?.type === 'DIRECT' && discount.finalPrice < price;
}
