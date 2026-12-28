import { z } from "zod";
import { firstParam, pageParamSchema, type SearchParams } from "@/lib/pagination";
import { VOUCHER_SCOPES } from "@/types/voucher";

export const MY_VOUCHERS_PATH = "/vouchers";
export const MY_VOUCHERS_PAGE_SIZE = 10;

export const MY_VOUCHER_TABS = [
  { value: "available", label: "Bisa dipakai", empty: "Belum ada voucher yang bisa dipakai." },
  { value: "used", label: "Terpakai", empty: "Belum ada voucher yang terpakai." },
  { value: "expired", label: "Kedaluwarsa", empty: "Tidak ada voucher yang kedaluwarsa." },
  { value: "all", label: "Semua", empty: "Anda belum punya voucher." },
] as const;

export const MY_VOUCHER_SORTS = {
  terbaru: { label: "Terbaru", query: { sortBy: "createdAt", order: "desc" } },
  "segera-berakhir": { label: "Segera berakhir", query: { sortBy: "expiresAt", order: "asc" } },
} as const;

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  status: z.enum(["available", "used", "expired", "all"]).catch("available"),
  scope: z.enum(VOUCHER_SCOPES).optional().catch(undefined),
  sort: z.enum(["terbaru", "segera-berakhir"]).catch("terbaru"),
});

export type MyVoucherFilters = z.infer<typeof filterSchema>;

export function parseMyVoucherFilters(params: SearchParams): MyVoucherFilters {
  return filterSchema.parse({
    page: firstParam(params.page),
    status: firstParam(params.status),
    scope: firstParam(params.scope) || undefined,
    sort: firstParam(params.sort),
  });
}

/** Query untuk backend GET /vouchers. */
export function toMyVouchersQuery({ page, status, scope, sort }: MyVoucherFilters) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(MY_VOUCHERS_PAGE_SIZE),
    ...MY_VOUCHER_SORTS[sort].query,
  });
  if (status !== "all") query.set("status", status);
  if (scope) query.set("scope", scope);
  return query;
}
