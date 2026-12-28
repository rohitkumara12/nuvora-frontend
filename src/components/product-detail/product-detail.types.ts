import type { CatalogProduct, CatalogStore } from '../catalog/catalog.types';

export interface ProductImageData {
  id: number;
  url: string;
  sortOrder: number;
}

/** Respons GET /products/:slug (stok & diskon di toko terpilih). */
export interface ProductDetailData extends Omit<CatalogProduct, 'imageUrl'> {
  images: ProductImageData[];
  store: CatalogStore;
}
