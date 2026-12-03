import { z } from "zod";

/** Bentuk respons list dari backend: `{ items, meta }`. */
export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type Paginated<T> = { items: T[]; meta: PaginationMeta };

export type SearchParams = Record<string, string | string[] | undefined>;

/** Ambil satu nilai dari searchParams (`?a=1&a=2` → "1"). */
export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Validasi `?page=` dari URL. Nilai yang tidak valid (mis. "abc", "-1")
 * dikembalikan ke halaman 1, bukan error, karena URL bisa diketik manual.
 */
export const pageParamSchema = z.coerce.number().int().min(1).catch(1);

/**
 * Nomor halaman yang ditampilkan, dengan "…" untuk celah.
 * Contoh (halaman 6 dari 20): [1, "…", 5, 6, 7, "…", 20]
 */
export function getPageItems(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const result: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…");
    result.push(p);
  });
  return result;
}

/** Buat URL dengan query yang sama, hanya beberapa key yang diganti/dihapus. */
export function buildHref(pathname: string, params: SearchParams, changes: Record<string, string | number | null>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const v = firstParam(value);
    if (v) query.set(key, v);
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === "") query.delete(key);
    else query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
