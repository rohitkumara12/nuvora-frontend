import type { PaginationMeta } from '@/lib/pagination';

/** Diskon produk aktif di toko terpilih (dari backend). MIN_PURCHASE tidak termasuk. */
export interface ProductDiscount {
  id: string;
  name: string;
  type: 'DIRECT' | 'BUY_X_GET_Y';
  valueType: 'PERCENTAGE' | 'NOMINAL' | null;
  value: number | null;
  buyQty: number | null;
  freeQty: number | null;
  endAt: string;
  /** Harga per unit setelah diskon. BUY_X_GET_Y = harga asli. */
  finalPrice: number;
}

export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  weightGram: number;
  category: { id: number; name: string; slug: string };
  imageUrl: string | null;
  /** Stok di toko terpilih; produk tanpa baris stok = 0. */
  stock: number;
  isAvailable: boolean;
  /** null bila tidak ada diskon produk aktif di toko ini. */
  discount: ProductDiscount | null;
}

export interface CatalogStore {
  id: string;
  name: string;
  isMain: boolean;
}

export interface CatalogProductsData {
  store: CatalogStore;
  items: CatalogProduct[];
  meta: PaginationMeta;
}

export interface CatalogCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
}

export interface CatalogFilters {
  page: number;
  search?: string;
  category?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
