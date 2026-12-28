export const DISCOUNT_TYPES = ["DIRECT", "MIN_PURCHASE", "BUY_X_GET_Y"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

/** Dihitung backend dari waktu server (discountStatus). */
export const DISCOUNT_STATUSES = ["active", "scheduled", "expired", "inactive"] as const;
export type DiscountStatus = (typeof DISCOUNT_STATUSES)[number];

export const VALUE_TYPES = ["PERCENTAGE", "NOMINAL"] as const;
export type ValueType = (typeof VALUE_TYPES)[number];

/** Baris diskon admin (GET /admin/discounts, /admin/discounts/:id). Field milik tipe lain bernilai null. */
export type AdminDiscount = {
  id: string;
  name: string;
  type: DiscountType;
  valueType: ValueType | null;
  value: number | null;
  minPurchase: number | null;
  maxDiscount: number | null;
  buyQty: number | null;
  freeQty: number | null;
  startAt: string;
  endAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  store: { id: string; name: string };
  /** null untuk MIN_PURCHASE. */
  product: { id: string; name: string; slug: string; price: number } | null;
  status: DiscountStatus;
  /** Nama atau email pembuat. */
  createdBy: string;
};

/** Aturan diskon yang dipakai untuk menampilkan ringkasan. */
export type DiscountRule = Pick<
  AdminDiscount,
  "type" | "valueType" | "value" | "minPurchase" | "maxDiscount" | "buyQty" | "freeQty"
>;
