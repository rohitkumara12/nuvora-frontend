import Link from "next/link";
import { VoucherScopeBadge } from "@/components/admin/vouchers/voucher-badges";
import { formatDateTime } from "@/lib/format";
import { USER_VOUCHER_STATUS_LABEL, formatVoucherRule } from "@/lib/voucher";
import type { MyVoucher, UserVoucherStatus } from "@/types/voucher";

const STATUS_CLASS: Record<UserVoucherStatus, string> = {
  available: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  used: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  expired: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  inactive: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

function StatusBadge({ status }: { status: UserVoucherStatus }) {
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[status]}`}>
      {USER_VOUCHER_STATUS_LABEL[status]}
    </span>
  );
}

function validityText({ status, usedAt, expiresAt }: MyVoucher) {
  if (usedAt) return `Dipakai pada ${formatDateTime(usedAt)}`;
  return `${status === "expired" ? "Berakhir pada" : "Berlaku s/d"} ${formatDateTime(expiresAt)}`;
}

/** Tempat voucher berlaku: produk tertentu (scope PRODUCT) dan toko. */
function VoucherTarget({ product, store }: Pick<MyVoucher, "product" | "store">) {
  return (
    <p className="text-sm text-slate-600">
      {product && (
        <>
          Untuk{" "}
          <Link href={`/products/${product.slug}`} className="font-medium text-[#003C21] underline">
            {product.name}
          </Link>
          {" · "}
        </>
      )}
      {store ? `Hanya di ${store.name}` : "Semua toko"}
    </p>
  );
}

export function MyVoucherCard({ voucher }: { voucher: MyVoucher }) {
  const usable = voucher.status === "available";
  return (
    <li className={`flex flex-col gap-2 rounded-xl border p-4 ${usable ? "border-emerald-200 bg-white" : "border-slate-200 bg-slate-50"}`}>
      <div className="flex items-start justify-between gap-3">
        <h3 className={`font-semibold ${usable ? "text-slate-900" : "text-slate-600"}`}>{voucher.name}</h3>
        <StatusBadge status={voucher.status} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-900">
        <VoucherScopeBadge scope={voucher.scope} />
        <span className="font-medium">{formatVoucherRule(voucher)}</span>
      </div>
      {voucher.description && <p className="text-sm text-slate-600">{voucher.description}</p>}
      <VoucherTarget product={voucher.product} store={voucher.store} />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-dashed border-slate-200 pt-2 text-xs text-slate-600">
        <span>{validityText(voucher)}</span>
        <code className="font-mono">{voucher.code}</code>
      </div>
    </li>
  );
}
