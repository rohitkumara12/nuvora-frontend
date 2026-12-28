import type { ValueType } from "@/types/discount";

export const VOUCHER_SCOPES = ["ORDER_TOTAL", "PRODUCT", "SHIPPING"] as const;
export type VoucherScope = (typeof VOUCHER_SCOPES)[number];

export const VOUCHER_TRIGGERS = ["MANUAL", "REFERRAL", "MIN_PURCHASE_REWARD", "ORDER_COUNT_REWARD"] as const;
export type VoucherTrigger = (typeof VOUCHER_TRIGGERS)[number];

/** Dihitung backend dari waktu server (voucherStatus). */
export const VOUCHER_STATUSES = ["active", "expired", "inactive"] as const;
export type VoucherStatus = (typeof VOUCHER_STATUSES)[number];

/** Baris voucher admin (GET /admin/vouchers, /admin/vouchers/:id). */
export type AdminVoucher = {
  id: string;
  name: string;
  description: string | null;
  scope: VoucherScope;
  valueType: ValueType;
  value: number;
  maxDiscount: number | null;
  minPurchase: number | null;
  trigger: VoucherTrigger;
  triggerMinPurchase: number | null;
  triggerOrderCount: number | null;
  /** Masa berlaku (hari) setelah voucher diterima pembeli. */
  validDays: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  /** null = semua toko. */
  store: { id: string; name: string } | null;
  /** Hanya untuk scope PRODUCT. */
  product: { id: string; name: string; slug: string; price: number } | null;
  status: VoucherStatus;
  /** Nama atau email pembuat. */
  createdBy: string;
  /** Jumlah pembeli yang sudah menerima voucher ini. */
  issuedCount: number;
};
