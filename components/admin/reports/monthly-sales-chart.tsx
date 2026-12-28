"use client";

import { useState } from "react";
import { formatCompact, formatRupiah } from "@/lib/format";
import { MONTH_NAMES } from "@/lib/report";
import type { SalesMonth } from "@/types/report";

const TICKS = [4, 3, 2, 1, 0];

/** Batas atas sumbu yang bulat: 1, 2, 2,5, atau 5 × 10^n. */
function niceMax(max: number) {
  if (max <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  return ([1, 2, 2.5, 5, 10].find((step) => step * power >= max) ?? 10) * power;
}

/** Tooltip kolom tepi diratakan ke tepi supaya tidak keluar dari grafik. */
function tooltipPosition(index: number) {
  if (index < 3) return "left-0";
  if (index > 8) return "right-0";
  return "left-1/2 -translate-x-1/2";
}

function Tooltip({ month, index }: { month: SalesMonth; index: number }) {
  return (
    <span
      className={`pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-left text-xs text-slate-300 shadow-lg ${tooltipPosition(index)}`}
    >
      <span className="block text-sm font-semibold text-white">{formatRupiah(month.netSales)}</span>
      {MONTH_NAMES[index]} · {month.orderCount.toLocaleString("id-ID")} pesanan
    </span>
  );
}

function AxisLines({ max }: { max: number }) {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
      {TICKS.map((tick) => (
        <div key={tick} className="relative h-0 border-t border-slate-200">
          <span className="absolute -left-14 -top-2 w-12 text-right text-[10px] tabular-nums text-slate-500 sm:text-xs">
            {formatCompact((max * tick) / 4)}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Grafik kolom penjualan bersih 12 bulan. Setiap kolom adalah tombol, jadi rincian muncul lewat
 * mouse, keyboard, dan sentuhan. Angka yang sama ada di tabel di bawahnya.
 */
export function MonthlySalesChart({ year, months }: { year: number; months: SalesMonth[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...months.map((m) => m.netSales)));

  return (
    <section aria-labelledby="monthly-chart-title" className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 id="monthly-chart-title" className="text-sm font-semibold text-slate-900">
        Penjualan bersih per bulan, {year}
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">Rupiah, setelah diskon dan sebelum ongkir</p>

      <div className="mt-14 pl-14">
        <div className="relative h-56">
          <AxisLines max={max} />
          <div className="absolute inset-0 flex" onPointerLeave={() => setActive(null)}>
            {months.map((month, i) => (
              <button
                key={month.month}
                type="button"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                aria-label={`${MONTH_NAMES[i]} ${year}: ${formatRupiah(month.netSales)}, ${month.orderCount} pesanan`}
                className="flex h-full min-w-0 flex-1 items-end justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500"
              >
                <span
                  className={`relative block w-3/5 max-w-6 rounded-t ${active === i ? "bg-emerald-700" : "bg-emerald-600"}`}
                  style={{ height: `${(Math.max(0, month.netSales) / max) * 100}%` }}
                >
                  {active === i && <Tooltip month={month} index={i} />}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div aria-hidden className="mt-2 flex text-[10px] text-slate-500 sm:text-xs">
          {months.map((month, i) => (
            <span key={month.month} className="min-w-0 flex-1 text-center">
              {MONTH_NAMES[i].slice(0, 3)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
