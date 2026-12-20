import type { PaginationMeta } from '@/lib/pagination';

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
