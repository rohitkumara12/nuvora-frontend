/** Baris di daftar produk admin (GET /admin/products). */
export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number;
  weightGram: number;
  isActive: boolean;
  category: { id: number; name: string };
  imageUrl: string | null;
  /** Total stok di toko yang boleh dilihat admin (store admin: tokonya saja). */
  stock: number;
};

export type StoreStock = {
  store: { id: string; name: string; isMain: boolean; isActive: boolean; cityName: string };
  stock: number;
  /** null jika produk belum pernah punya stok di toko ini. */
  updatedAt: string | null;
};

/** Detail produk admin (GET /admin/products/:slug). */
export type AdminProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  weightGram: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: { id: number; name: string; slug: string };
  images: { id: number; url: string; sortOrder: number }[];
  totalStock: number;
  stocks: StoreStock[];
};

/** Stok di bawah atau sama dengan angka ini ditandai "menipis". */
export const LOW_STOCK_THRESHOLD = 10;
