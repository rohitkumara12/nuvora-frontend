import { z } from "zod";
import { fromJakartaInput, toJakartaInput } from "@/lib/format";
import { VALUE_TYPES, type ValueType } from "@/types/discount";
import {
  VOUCHER_SCOPES,
  VOUCHER_TRIGGERS,
  type AdminVoucher,
  type VoucherScope,
  type VoucherTrigger,
} from "@/types/voucher";

/**
 * Sama dengan aturan backend (vouchers.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * nominal ≥ harga produk dan kedaluwarsa di masa depan tetap dicek backend.
 */
export const VOUCHER_NAME_MIN = 3;
export const VOUCHER_NAME_MAX = 100;
export const VOUCHER_DESCRIPTION_MAX = 500;
export const VOUCHER_VALID_DAYS_MAX = 365;
export const VOUCHER_ORDER_COUNT_MAX = 1000;
const PERCENT_MAX = 100;
const NOMINAL_MAX = 100_000_000;

type Ctx = z.RefinementCtx;

/** Wajib diisi, bilangan bulat, dalam rentang. Mengembalikan angkanya bila valid. */
function checkInt(ctx: Ctx, path: string, raw: string, label: string, min: number, max: number) {
  if (raw === "") {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} wajib diisi` });
    return null;
  }
  if (!/^\d+$/.test(raw)) {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} harus bilangan bulat` });
    return null;
  }
  const n = Number(raw);
  if (n < min || n > max) {
    const message = n < min ? `${label} minimal ${min.toLocaleString("id-ID")}` : `${label} maksimal ${max.toLocaleString("id-ID")}`;
    ctx.addIssue({ code: "custom", path: [path], message });
    return null;
  }
  return n;
}

export const voucherFormSchema = z
  .object({
    scope: z.enum(VOUCHER_SCOPES),
    name: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s+/g, " "))
      .pipe(
        z
          .string()
          .min(1, { error: "Nama voucher wajib diisi", abort: true })
          .min(VOUCHER_NAME_MIN, { error: `Nama voucher minimal ${VOUCHER_NAME_MIN} karakter`, abort: true })
          .max(VOUCHER_NAME_MAX, `Nama voucher maksimal ${VOUCHER_NAME_MAX} karakter`),
      ),
    description: z.string().trim().max(VOUCHER_DESCRIPTION_MAX, `Deskripsi maksimal ${VOUCHER_DESCRIPTION_MAX} karakter`),
    /** Hanya super admin saat membuat. "" = semua toko. */
    storeId: z.string(),
    productId: z.string(),
    valueType: z.enum(VALUE_TYPES),
    value: z.string().trim(),
    maxDiscount: z.string().trim(),
    /** Opsional. */
    minPurchase: z.string().trim(),
    trigger: z.enum(VOUCHER_TRIGGERS),
    triggerMinPurchase: z.string().trim(),
    triggerOrderCount: z.string().trim(),
    validDays: z.string().trim(),
    /** Opsional, nilai datetime-local (WIB). */
    expiresAt: z.string(),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.scope === "PRODUCT" && !v.productId) {
      ctx.addIssue({ code: "custom", path: ["productId"], message: "Produk wajib dipilih" });
    }

    const isPercent = v.valueType === "PERCENTAGE";
    checkInt(ctx, "value", v.value, "Nilai voucher", 1, isPercent ? PERCENT_MAX : NOMINAL_MAX);
    if (isPercent) checkInt(ctx, "maxDiscount", v.maxDiscount, "Maksimal potongan", 1, NOMINAL_MAX);
    if (v.minPurchase !== "") checkInt(ctx, "minPurchase", v.minPurchase, "Minimal belanja", 1, NOMINAL_MAX);

    checkInt(ctx, "validDays", v.validDays, "Masa berlaku", 1, VOUCHER_VALID_DAYS_MAX);

    if (v.trigger === "MIN_PURCHASE_REWARD") {
      checkInt(ctx, "triggerMinPurchase", v.triggerMinPurchase, "Syarat minimal belanja", 1, NOMINAL_MAX);
    }
    if (v.trigger === "ORDER_COUNT_REWARD") {
      checkInt(ctx, "triggerOrderCount", v.triggerOrderCount, "Syarat jumlah pesanan", 1, VOUCHER_ORDER_COUNT_MAX);
    }
  });

export type VoucherFormInput = z.input<typeof voucherFormSchema>;
export type VoucherFormValues = z.output<typeof voucherFormSchema>;

/** Body API untuk POST/PATCH /admin/vouchers. `null` = kosong / kosongkan. */
export type VoucherPayload = {
  name: string;
  description: string | null;
  productId?: string;
  valueType: ValueType;
  value: number;
  maxDiscount: number | null;
  minPurchase: number | null;
  trigger: VoucherTrigger;
  triggerMinPurchase: number | null;
  triggerOrderCount: number | null;
  validDays: number;
  expiresAt: string | null;
  isActive: boolean;
};

const numberOrNull = (raw: string) => (raw === "" ? null : Number(raw));

export function toVoucherPayload(v: VoucherFormValues): VoucherPayload {
  return {
    name: v.name,
    description: v.description || null,
    ...(v.scope === "PRODUCT" && { productId: v.productId }),
    valueType: v.valueType,
    value: Number(v.value),
    // Field yang tidak relevan dikirim null supaya nilai lama ikut terhapus saat edit.
    maxDiscount: v.valueType === "PERCENTAGE" ? Number(v.maxDiscount) : null,
    minPurchase: numberOrNull(v.minPurchase),
    trigger: v.trigger,
    triggerMinPurchase: v.trigger === "MIN_PURCHASE_REWARD" ? Number(v.triggerMinPurchase) : null,
    triggerOrderCount: v.trigger === "ORDER_COUNT_REWARD" ? Number(v.triggerOrderCount) : null,
    validDays: Number(v.validDays),
    expiresAt: v.expiresAt ? fromJakartaInput(v.expiresAt) : null,
    isActive: v.isActive,
  };
}

/** Body untuk POST: aturan + scope (+ toko untuk super admin; "" = semua toko). */
export function toCreateVoucherBody(v: VoucherFormValues, isSuper: boolean) {
  return { scope: v.scope, ...toVoucherPayload(v), ...(isSuper && { storeId: v.storeId || null }) };
}

/** Tanggal dibandingkan per menit (form tidak punya detik). */
function sameValue(key: keyof VoucherPayload, a: unknown, b: unknown) {
  if (key === "expiresAt" && typeof a === "string" && typeof b === "string") {
    return toJakartaInput(a) === toJakartaInput(b);
  }
  return a === b;
}

/** Field yang berubah saja, untuk PATCH. `scope` dan `storeId` tidak pernah dikirim. */
export function diffVoucherPayload(next: VoucherPayload, prev: VoucherPayload): Partial<VoucherPayload> {
  const changes: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof VoucherPayload)[]) {
    if (!sameValue(key, next[key], prev[key])) changes[key] = next[key];
  }
  return changes as Partial<VoucherPayload>;
}

/** Payload dari data tersimpan, sebagai pembanding `diffVoucherPayload`. */
export function payloadFromVoucher(v: AdminVoucher): VoucherPayload {
  return {
    name: v.name,
    description: v.description,
    ...(v.scope === "PRODUCT" && v.product && { productId: v.product.id }),
    valueType: v.valueType,
    value: v.value,
    maxDiscount: v.maxDiscount,
    minPurchase: v.minPurchase,
    trigger: v.trigger,
    triggerMinPurchase: v.triggerMinPurchase,
    triggerOrderCount: v.triggerOrderCount,
    validDays: v.validDays,
    expiresAt: v.expiresAt,
    isActive: v.isActive,
  };
}

/** Nilai awal form. */
export function toVoucherDefaults(v: AdminVoucher | null, scope: VoucherScope = "ORDER_TOTAL"): VoucherFormInput {
  const text = (n: number | null) => (n == null ? "" : String(n));
  if (!v) {
    return {
      scope,
      name: "",
      description: "",
      storeId: "",
      productId: "",
      valueType: "PERCENTAGE",
      value: "",
      maxDiscount: "",
      minPurchase: "",
      trigger: "MANUAL",
      triggerMinPurchase: "",
      triggerOrderCount: "",
      validDays: "30",
      expiresAt: "",
      isActive: true,
    };
  }
  return {
    scope: v.scope,
    name: v.name,
    description: v.description ?? "",
    storeId: v.store?.id ?? "",
    productId: v.product?.id ?? "",
    valueType: v.valueType,
    value: text(v.value),
    maxDiscount: text(v.maxDiscount),
    minPurchase: text(v.minPurchase),
    trigger: v.trigger,
    triggerMinPurchase: text(v.triggerMinPurchase),
    triggerOrderCount: text(v.triggerOrderCount),
    validDays: text(v.validDays),
    expiresAt: v.expiresAt ? toJakartaInput(v.expiresAt) : "",
    isActive: v.isActive,
  };
}
