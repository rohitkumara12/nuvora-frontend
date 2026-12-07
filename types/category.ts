/** Kategori di halaman admin (GET /admin/categories). */
export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  /** Jumlah produk (yang belum dihapus) di kategori ini. */
  productCount: number;
};
