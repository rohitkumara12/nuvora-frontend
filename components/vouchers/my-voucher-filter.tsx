import Form from "next/form";
import Link from "next/link";
import { MY_VOUCHERS_PATH, MY_VOUCHER_SORTS, MY_VOUCHER_TABS, type MyVoucherFilters } from "@/lib/my-vouchers";
import { buildHref, type SearchParams } from "@/lib/pagination";
import { VOUCHER_SCOPE_LABEL } from "@/lib/voucher";
import { VOUCHER_SCOPES } from "@/types/voucher";

const selectClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#003C21] focus:ring-2 focus:ring-[#003C21]/20";

function StatusTabs({ active, params }: { active: MyVoucherFilters["status"]; params: SearchParams }) {
  return (
    <nav aria-label="Status voucher" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-1">
      {MY_VOUCHER_TABS.map(({ value, label }) => (
        <Link
          key={value}
          href={buildHref(MY_VOUCHERS_PATH, params, { status: value === "available" ? null : value, page: null })}
          aria-current={value === active ? "page" : undefined}
          className={`flex h-11 shrink-0 items-center rounded-xl px-4 text-sm font-semibold ${
            value === active ? "bg-[#003C21] text-white" : "bg-white text-[#003C21] hover:bg-green-50"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Form GET: submit mengubah URL dan otomatis kembali ke halaman 1. Status aktif ikut lewat input hidden. */
function ScopeAndSort({ status, scope, sort }: MyVoucherFilters) {
  return (
    <Form
      action={MY_VOUCHERS_PATH}
      // key: isi ulang nilai input saat filter berubah lewat navigasi (mis. tombol Back).
      key={[status, scope, sort].join("|")}
      className="grid grid-cols-2 items-end gap-2 sm:flex"
    >
      {status !== "available" && <input type="hidden" name="status" value={status} />}
      <label className="text-xs font-medium text-[#647067] sm:w-44">
        Jenis
        <select name="scope" defaultValue={scope ?? ""} className={`${selectClass} mt-1`}>
          <option value="">Semua jenis</option>
          {VOUCHER_SCOPES.map((value) => (
            <option key={value} value={value}>
              {VOUCHER_SCOPE_LABEL[value]}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs font-medium text-[#647067] sm:w-44">
        Urutkan
        <select name="sort" defaultValue={sort} className={`${selectClass} mt-1`}>
          {Object.entries(MY_VOUCHER_SORTS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="col-span-2 h-11 rounded-lg border border-[#003C21] bg-white px-4 text-sm font-semibold text-[#003C21] hover:bg-green-50"
      >
        Terapkan
      </button>
    </Form>
  );
}

export function MyVoucherFilter({ filters, params }: { filters: MyVoucherFilters; params: SearchParams }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <StatusTabs active={filters.status} params={params} />
      <ScopeAndSort {...filters} />
    </div>
  );
}
