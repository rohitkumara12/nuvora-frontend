import { z } from "zod";
import { fromJakartaInput, toJakartaInput } from "@/lib/format";
import { DISCOUNT_TYPES, VALUE_TYPES, type AdminDiscount, type DiscountType, type ValueType } from "@/types/discount";

/**
 * Sama dengan aturan backend (discounts.schema.ts). Validasi di browser hanya untuk kenyamanan;
 * tumpang tindih periode, nominal ≥ harga produk, dan tanggal di masa depan tetap dicek backend.
 */
export const DISCOUNT_NAME_MIN = 3;
export const DISCOUNT_NAME_MAX = 100;
export const DISCOUNT_PERCENT_MAX = 100;
export const DISCOUNT_NOMINAL_MAX = 100_000_000;
export const DISCOUNT_QTY_MAX = 100;
export const DISCOUNT_MAX_DAYS = 366;
const DAY_MS = 86_400_000;

/** Angka disimpan sebagai string di form (supaya bisa kosong). null = kosong atau bukan bilangan bulat. */
function toInt(value: string): number | null {
  return /^\d+$/.test(value) ? Number(value) : null;
}

type Ctx = z.RefinementCtx;

/** Wajib diisi, bilangan bulat, dalam rentang. Mengembalikan angkanya bila valid. */
function checkInt(ctx: Ctx, path: string, raw: string, label: string, min: number, max: number) {
  if (raw === "") {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} wajib diisi` });
    return null;
  }
  const n = toInt(raw);
  if (n === null) {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} harus bilangan bulat` });
    return null;
  }
  if (n < min) {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} minimal ${min.toLocaleString("id-ID")}` });
    return null;
  }
  if (n > max) {
    ctx.addIssue({ code: "custom", path: [path], message: `${label} maksimal ${max.toLocaleString("id-ID")}` });
    return null;
  }
  return n;
}

export const discountFormSchema = z
  .object({
    type: z.enum(DISCOUNT_TYPES),
    name: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s+/g, " "))
      .pipe(
        z
          .string()
          .min(1, { error: "Nama diskon wajib diisi", abort: true })
          .min(DISCOUNT_NAME_MIN, { error: `Nama diskon minimal ${DISCOUNT_NAME_MIN} karakter`, abort: true })
          .max(DISCOUNT_NAME_MAX, `Nama diskon maksimal ${DISCOUNT_NAME_MAX} karakter`),
      ),
    /** Hanya dipakai super admin saat membuat. */
    storeId: z.string(),
    productId: z.string(),
    valueType: z.enum(VALUE_TYPES),
    value: z.string().trim(),
    minPurchase: z.string().trim(),
    maxDiscount: z.string().trim(),
    buyQty: z.string().trim(),
    freeQty: z.string().trim(),
    startAt: z.string().min(1, "Tanggal mulai wajib diisi"),
    endAt: z.string().min(1, "Tanggal berakhir wajib diisi"),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    // Periode
    if (v.startAt && v.endAt) {
      const start = new Date(fromJakartaInput(v.startAt)).getTime();
      const end = new Date(fromJakartaInput(v.endAt)).getTime();
      if (end <= start) {
        ctx.addIssue({ code: "custom", path: ["endAt"], message: "Tanggal berakhir harus setelah tanggal mulai" });
      } else if (end - start > DISCOUNT_MAX_DAYS * DAY_MS) {
        ctx.addIssue({ code: "custom", path: ["endAt"], message: `Periode diskon maksimal ${DISCOUNT_MAX_DAYS} hari` });
      }
    }

    // Hanya field milik tipe yang dipilih yang diperiksa.
    if (v.type !== "MIN_PURCHASE" && !v.productId) {
      ctx.addIssue({ code: "custom", path: ["productId"], message: "Produk wajib dipilih" });
    }

    if (v.type === "BUY_X_GET_Y") {
      checkInt(ctx, "buyQty", v.buyQty, "Jumlah beli", 1, DISCOUNT_QTY_MAX);
      checkInt(ctx, "freeQty", v.freeQty, "Jumlah gratis", 1, DISCOUNT_QTY_MAX);
      return;
    }

    const isPercent = v.valueType === "PERCENTAGE";
    const value = checkInt(ctx, "value", v.value, "Nilai diskon", 1, isPercent ? DISCOUNT_PERCENT_MAX : DISCOUNT_NOMINAL_MAX);

    if (v.type === "MIN_PURCHASE") {
      const minPurchase = checkInt(ctx, "minPurchase", v.minPurchase, "Minimal belanja", 1, DISCOUNT_NOMINAL_MAX);
      if (isPercent) {
        checkInt(ctx, "maxDiscount", v.maxDiscount, "Maksimal potongan", 1, DISCOUNT_NOMINAL_MAX);
      } else if (value !== null && minPurchase !== null && value > minPurchase) {
        ctx.addIssue({ code: "custom", path: ["value"], message: "Potongan tidak boleh melebihi minimal belanja" });
      }
    }
  });

export type DiscountFormInput = z.input<typeof discountFormSchema>;
export type DiscountFormValues = z.output<typeof discountFormSchema>;

/** Body API untuk POST/PATCH /admin/discounts. Hanya field milik tipenya yang dikirim. */
export type DiscountPayload = {
  name: string;
  startAt: string;
  endAt: string;
  isActive: boolean;
  productId?: string;
  valueType?: ValueType;
  value?: number;
  minPurchase?: number;
  maxDiscount?: number | null;
  buyQty?: number;
  freeQty?: number;
};

export function toDiscountPayload(v: DiscountFormValues): DiscountPayload {
  const common = {
    name: v.name,
    startAt: fromJakartaInput(v.startAt),
    endAt: fromJakartaInput(v.endAt),
    isActive: v.isActive,
  };

  switch (v.type) {
    case "DIRECT":
      return { ...common, productId: v.productId, valueType: v.valueType, value: Number(v.value) };
    case "MIN_PURCHASE":
      return {
        ...common,
        valueType: v.valueType,
        value: Number(v.value),
        minPurchase: Number(v.minPurchase),
        // Nominal tidak punya maks potongan; null mengosongkan nilai lama saat edit.
        maxDiscount: v.valueType === "PERCENTAGE" ? Number(v.maxDiscount) : null,
      };
    case "BUY_X_GET_Y":
      return { ...common, productId: v.productId, buyQty: Number(v.buyQty), freeQty: Number(v.freeQty) };
  }
}

/** Body untuk POST: aturan + tipe (+ toko untuk super admin). */
export function toCreateDiscountBody(v: DiscountFormValues, isSuper: boolean) {
  return { type: v.type, ...toDiscountPayload(v), ...(isSuper && { storeId: v.storeId }) };
}

/** Tanggal dibandingkan per menit (form tidak punya detik). */
function sameValue(key: keyof DiscountPayload, a: unknown, b: unknown) {
  if ((key === "startAt" || key === "endAt") && typeof a === "string" && typeof b === "string") {
    return toJakartaInput(a) === toJakartaInput(b);
  }
  return a === b;
}

/** Field yang berubah saja, untuk PATCH. `type` dan `storeId` tidak pernah dikirim (tidak bisa diubah). */
export function diffDiscountPayload(next: DiscountPayload, prev: DiscountPayload): Partial<DiscountPayload> {
  const changes: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof DiscountPayload)[]) {
    if (!sameValue(key, next[key], prev[key])) changes[key] = next[key];
  }
  return changes as Partial<DiscountPayload>;
}

/** Payload dari data tersimpan, sebagai pembanding `diffDiscountPayload`. */
export function payloadFromDiscount(d: AdminDiscount): DiscountPayload {
  const optional = <T,>(value: T | null) => value ?? undefined;
  return {
    name: d.name,
    startAt: d.startAt,
    endAt: d.endAt,
    isActive: d.isActive,
    productId: optional(d.product?.id ?? null),
    valueType: optional(d.valueType),
    value: optional(d.value),
    minPurchase: optional(d.minPurchase),
    maxDiscount: d.maxDiscount,
    buyQty: optional(d.buyQty),
    freeQty: optional(d.freeQty),
  };
}

const WEEK_MS = 7 * DAY_MS;

/** Nilai awal form. Memakai waktu sekarang, jadi panggil saat dialog dibuka (di browser). */
export function toDiscountDefaults(d: AdminDiscount | null, type: DiscountType = "DIRECT"): DiscountFormInput {
  if (!d) {
    const now = Date.now();
    return {
      type,
      name: "",
      storeId: "",
      productId: "",
      valueType: "PERCENTAGE",
      value: "",
      minPurchase: "",
      maxDiscount: "",
      buyQty: "1",
      freeQty: "1",
      startAt: toJakartaInput(new Date(now).toISOString()),
      endAt: toJakartaInput(new Date(now + WEEK_MS).toISOString()),
      isActive: true,
    };
  }
  const text = (n: number | null) => (n == null ? "" : String(n));
  return {
    type: d.type,
    name: d.name,
    storeId: d.store.id,
    productId: d.product?.id ?? "",
    valueType: d.valueType ?? "PERCENTAGE",
    value: text(d.value),
    minPurchase: text(d.minPurchase),
    maxDiscount: text(d.maxDiscount),
    buyQty: text(d.buyQty) || "1",
    freeQty: text(d.freeQty) || "1",
    startAt: toJakartaInput(d.startAt),
    endAt: toJakartaInput(d.endAt),
    isActive: d.isActive,
  };
}
