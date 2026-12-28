import { formatRupiah } from "@/lib/format";
import type { DiscountRule, DiscountStatus, DiscountType } from "@/types/discount";

export const DISCOUNT_TYPE_LABEL: Record<DiscountType, string> = {
  DIRECT: "Diskon langsung",
  MIN_PURCHASE: "Minimal belanja",
  BUY_X_GET_Y: "Beli X gratis Y",
};

export const DISCOUNT_TYPE_HINT: Record<DiscountType, string> = {
  DIRECT: "Potongan harga untuk satu produk.",
  MIN_PURCHASE: "Potongan bila total belanja mencapai batas tertentu.",
  BUY_X_GET_Y: "Gratis produk yang sama setelah membeli jumlah tertentu.",
};

export const DISCOUNT_STATUS_LABEL: Record<DiscountStatus, string> = {
  active: "Aktif",
  scheduled: "Terjadwal",
  expired: "Berakhir",
  inactive: "Nonaktif",
};

function formatValue(rule: Pick<DiscountRule, "valueType" | "value">) {
  if (rule.value == null) return "-";
  return rule.valueType === "PERCENTAGE" ? `${rule.value}%` : formatRupiah(rule.value);
}

/**
 * Ringkasan aturan, mis. "10% per produk", "Rp5.000 per produk",
 * "10% (maks. Rp20.000) · min. belanja Rp100.000", "Beli 2 gratis 1".
 */
export function formatDiscountRule(rule: DiscountRule): string {
  switch (rule.type) {
    case "DIRECT":
      return `${formatValue(rule)} per produk`;
    case "MIN_PURCHASE": {
      const max = rule.valueType === "PERCENTAGE" && rule.maxDiscount != null ? ` (maks. ${formatRupiah(rule.maxDiscount)})` : "";
      const min = rule.minPurchase != null ? ` · min. belanja ${formatRupiah(rule.minPurchase)}` : "";
      return `${formatValue(rule)}${max}${min}`;
    }
    case "BUY_X_GET_Y":
      return `Beli ${rule.buyQty ?? 1} gratis ${rule.freeQty ?? 1}`;
  }
}
