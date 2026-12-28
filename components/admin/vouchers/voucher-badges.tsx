import { Clock, Store } from "lucide-react";
import { VOUCHER_SCOPE_LABEL, VOUCHER_STATUS_LABEL } from "@/lib/voucher";
import type { VoucherScope, VoucherStatus } from "@/types/voucher";

const badge = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";

const SCOPE_CLASS: Record<VoucherScope, string> = {
  ORDER_TOTAL: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  PRODUCT: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  SHIPPING: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
};

const STATUS_CLASS: Record<VoucherStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  expired: "bg-slate-100 text-slate-500",
};

export function VoucherScopeBadge({ scope }: { scope: VoucherScope }) {
  return <span className={`${badge} ${SCOPE_CLASS[scope]}`}>{VOUCHER_SCOPE_LABEL[scope]}</span>;
}

export function VoucherStatusBadge({ status }: { status: VoucherStatus }) {
  return (
    <span className={`${badge} ${STATUS_CLASS[status]}`}>
      {status === "expired" && <Clock className="size-3" aria-hidden />}
      {VOUCHER_STATUS_LABEL[status]}
    </span>
  );
}

/** Voucher tanpa toko berlaku di semua toko. */
export function AllStoresBadge() {
  return (
    <span className={`${badge} bg-violet-50 text-violet-700 ring-1 ring-violet-200`}>
      <Store className="size-3" aria-hidden />
      Semua toko
    </span>
  );
}
