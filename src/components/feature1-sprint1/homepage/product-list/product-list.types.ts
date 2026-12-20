import type { CatalogProduct } from '../../../catalog/catalog.types';

export interface ProductProps {
  product: CatalogProduct;
}

export interface ProductCardProps extends ProductProps {
  /** Belum dipakai: diisi saat integrasi keranjang. */
  onAddToCart?: (product: CatalogProduct) => void;
}
