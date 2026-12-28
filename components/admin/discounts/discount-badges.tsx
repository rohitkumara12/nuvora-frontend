import { Clock } from "lucide-react";
import { DISCOUNT_STATUS_LABEL, DISCOUNT_TYPE_LABEL } from "@/lib/discount";
import type { DiscountStatus, DiscountType } from "@/types/discount";

const badge = "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";

const TYPE_CLASS: Record<DiscountType, string> = {
  DIRECT: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  MIN_PURCHASE: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
  BUY_X_GET_Y: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
};

const STATUS_CLASS: Record<DiscountStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  scheduled: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  inactive: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  expired: "bg-slate-100 text-slate-500",
};

export function DiscountTypeBadge({ type }: { type: DiscountType }) {
  return <span className={`${badge} ${TYPE_CLASS[type]}`}>{DISCOUNT_TYPE_LABEL[type]}</span>;
}

export function DiscountStatusBadge({ status }: { status: DiscountStatus }) {
  return (
    <span className={`${badge} ${STATUS_CLASS[status]}`}>
      {status === "expired" && <Clock className="size-3" aria-hidden />}
      {DISCOUNT_STATUS_LABEL[status]}
    </span>
  );
}
