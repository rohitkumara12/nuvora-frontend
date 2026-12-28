import type { ReactNode } from "react";
import Form from "next/form";
import Link from "next/link";
import { Search, Store, X } from "lucide-react";
import { MONTH_NAMES, yearOptions, type Period } from "@/lib/report";
import type { ReportScope } from "@/lib/report-stores";

const inputClass =
  "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

type SelectProps = {
  label: string;
  name: string;
  defaultValue: string | number;
  options: { value: string | number; label: string }[];
  className?: string;
};

export function FilterSelect({ label, name, defaultValue, options, className = "" }: SelectProps) {
  return (
    <label className={`block text-xs font-medium text-slate-600 ${className}`}>
      {label}
      <select name={name} defaultValue={defaultValue} className={`${inputClass} mt-1`}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function StoreFilter({ stores, storeId, storeLabel }: ReportScope) {
  if (!stores) {
    return (
      <p className="col-span-2 flex items-center gap-2 py-2 text-sm text-slate-600 sm:mr-2">
        <Store className="size-4 text-slate-400" aria-hidden />
        Toko: <span className="font-medium text-slate-900">{storeLabel}</span>
      </p>
    );
  }
  const options = [{ value: "", label: "Semua toko" }, ...stores.map((s) => ({ value: s.id, label: s.name }))];
  return (
    <FilterSelect
      label="Toko"
      name="storeId"
      defaultValue={storeId ?? ""}
      options={options}
      className="col-span-2 sm:w-56"
    />
  );
}

type ReportFilterProps = {
  /** Path halaman; submit mengubah query URL dan kembali ke halaman 1. */
  action: string;
  period: Period;
  /** false = laporan setahun penuh, cukup pilih tahun. */
  showMonth?: boolean;
  scope: ReportScope;
  /** Isi kolom cari. undefined = halaman ini tidak punya pencarian. */
  search?: string;
  searchPlaceholder?: string;
  /** Query lain yang ikut dikirim, mis. tab dan urutan aktif. */
  hidden?: Record<string, string | number | undefined>;
  /** Filter tambahan khusus halaman ini. */
  children?: ReactNode;
  /** undefined = belum ada filter, tombol Reset disembunyikan. */
  resetHref?: string;
  /** Berubah saat filter tambahan berubah, supaya input terisi ulang (mis. tombol Back). */
  extraKey?: string;
};

/** Satu baris filter untuk seluruh laporan di bawahnya. Tetap jalan tanpa JavaScript. */
export function ReportFilter({
  action,
  period,
  showMonth = true,
  scope,
  search,
  searchPlaceholder,
  hidden = {},
  children,
  resetHref,
  extraKey,
}: ReportFilterProps) {
  return (
    <Form
      action={action}
      key={[period.year, period.month, scope.storeId, search, extraKey].join("|")}
      className="grid grid-cols-2 items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex sm:flex-wrap"
    >
      {Object.entries(hidden).map(
        ([name, value]) => value !== undefined && <input key={name} type="hidden" name={name} value={value} />,
      )}
      {showMonth && (
        <FilterSelect
          label="Bulan"
          name="month"
          defaultValue={period.month}
          options={MONTH_NAMES.map((label, i) => ({ value: i + 1, label }))}
          className="sm:w-36"
        />
      )}
      <FilterSelect
        label="Tahun"
        name="year"
        defaultValue={period.year}
        options={yearOptions(period.year).map((year) => ({ value: year, label: String(year) }))}
        className={showMonth ? "sm:w-28" : "col-span-2 sm:w-28"}
      />
      <StoreFilter {...scope} />
      {children}
      {searchPlaceholder && (
        <label className="col-span-2 block text-xs font-medium text-slate-600 sm:min-w-52 sm:flex-1">
          Cari
          <span className="relative mt-1 block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              type="search"
              name="search"
              defaultValue={search}
              maxLength={100}
              placeholder={searchPlaceholder}
              className={`${inputClass} pl-9`}
            />
          </span>
        </label>
      )}
      <div className="col-span-2 flex gap-2">
        <button
          type="submit"
          className="h-10 flex-1 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700 sm:flex-none"
        >
          Terapkan
        </button>
        {resetHref && (
          <Link
            href={resetHref}
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <X className="size-4" aria-hidden />
            Reset
          </Link>
        )}
      </div>
    </Form>
  );
}
