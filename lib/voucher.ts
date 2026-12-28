import { formatDateTime, formatRupiah } from "@/lib/format";
import type { AdminVoucher, UserVoucherStatus, VoucherScope, VoucherStatus, VoucherTrigger } from "@/types/voucher";

export const VOUCHER_SCOPE_LABEL: Record<VoucherScope, string> = {
  ORDER_TOTAL: "Total belanja",
  PRODUCT: "Satu produk",
  SHIPPING: "Ongkos kirim",
};

export const VOUCHER_SCOPE_HINT: Record<VoucherScope, string> = {
  ORDER_TOTAL: "Potongan dari total belanja setelah diskon.",
  PRODUCT: "Potongan untuk satu produk tertentu di keranjang.",
  SHIPPING: "Potongan ongkos kirim.",
};

export const VOUCHER_TRIGGER_LABEL: Record<VoucherTrigger, string> = {
  MANUAL: "Manual",
  REFERRAL: "Referral",
  MIN_PURCHASE_REWARD: "Hadiah minimal belanja",
  ORDER_COUNT_REWARD: "Hadiah jumlah pesanan",
};

export const VOUCHER_STATUS_LABEL: Record<VoucherStatus, string> = {
  active: "Aktif",
  expired: "Kedaluwarsa",
  inactive: "Nonaktif",
};

export const USER_VOUCHER_STATUS_LABEL: Record<UserVoucherStatus, string> = {
  available: "Bisa dipakai",
  used: "Terpakai",
  expired: "Kedaluwarsa",
  inactive: "Nonaktif",
};

type VoucherRule = Pick<AdminVoucher, "valueType" | "value" | "maxDiscount" | "minPurchase">;

/** "50% (maks. Rp10.000) · min. belanja Rp50.000", "Rp2.000". */
export function formatVoucherRule(v: VoucherRule): string {
  const value = v.valueType === "PERCENTAGE" ? `${v.value}%` : formatRupiah(v.value);
  const max = v.valueType === "PERCENTAGE" && v.maxDiscount != null ? ` (maks. ${formatRupiah(v.maxDiscount)})` : "";
  const min = v.minPurchase != null ? ` · min. belanja ${formatRupiah(v.minPurchase)}` : "";
  return `${value}${max}${min}`;
}

/** "30 hari setelah diterima · s/d 31 Des 2026, 23.59". */
export function formatVoucherValidity(v: Pick<AdminVoucher, "validDays" | "expiresAt">): string {
  const days = `${v.validDays} hari setelah diterima`;
  return v.expiresAt ? `${days} · s/d ${formatDateTime(v.expiresAt)}` : days;
}
