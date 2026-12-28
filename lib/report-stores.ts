import "server-only";
import { redirect } from "next/navigation";
import { ApiError, requireAdmin, serverFetch } from "@/lib/dal";
import { buildHref, type SearchParams } from "@/lib/pagination";
import type { InventoryStore } from "@/types/inventory";

export type ReportScope = {
  /** Pilihan toko untuk Super Admin; undefined = Store Admin (tidak bisa memilih). */
  stores?: InventoryStore[];
  /** Dikirim ke backend. Store Admin: undefined, backend selalu memakai tokonya. */
  storeId?: string;
  /** Nama toko yang dilaporkan, atau "Semua toko". */
  storeLabel: string;
};

type RequestedStore = { storeId?: string; pathname: string; params: SearchParams };

/**
 * Toko yang dilaporkan untuk admin yang sedang login.
 * `noStore` = store admin belum ditugaskan ke toko (backend 403).
 */
export async function getReportScope({
  storeId,
  pathname,
  params,
}: RequestedStore): Promise<ReportScope | { noStore: string }> {
  const user = await requireAdmin();
  let stores: InventoryStore[];
  try {
    ({ data: stores } = await serverFetch<{ data: InventoryStore[] }>("/admin/inventory/stores"));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return { noStore: error.message };
    throw error;
  }

  // Store admin: storeId di URL diabaikan supaya tidak memicu 403.
  if (user.role !== "SUPER_ADMIN") {
    return stores.length > 0 ? { storeLabel: stores[0].name } : { noStore: "Toko Anda sudah tidak tersedia" };
  }

  const selected = stores.find((s) => s.id === storeId);
  // Toko tidak dikenal (mis. sudah dihapus) → kembali ke semua toko.
  if (storeId && !selected) redirect(buildHref(pathname, params, { storeId: null, page: null }));
  return { stores, storeId: selected?.id, storeLabel: selected?.name ?? "Semua toko" };
}
