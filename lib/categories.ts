import "server-only";
import { serverFetch } from "@/lib/dal";
import type { Paginated } from "@/lib/pagination";
import type { AdminCategory } from "@/types/category";

/** Batas `limit` di backend (utils/pagination.ts). Kategori jauh lebih sedikit dari ini. */
const CATEGORY_LIMIT = 100;

/** Pilihan kategori untuk form produk (urut nama). */
export async function getCategoryOptions() {
  const { items } = await serverFetch<Paginated<AdminCategory>>(`/admin/categories?limit=${CATEGORY_LIMIT}`);
  return items.map(({ id, name }) => ({ id, name }));
}
