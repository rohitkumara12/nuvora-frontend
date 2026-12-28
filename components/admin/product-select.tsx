"use client";

import { useEffect, useId, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Loader2, Search, X } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { Paginated } from "@/lib/pagination";
import type { AdminProductRow } from "@/types/product";
import { ProductThumb } from "@/components/admin/products/product-thumb";

export type ProductOption = Pick<AdminProductRow, "id" | "name" | "price" | "imageUrl">;

type Props = {
  /** id untuk <label htmlFor>. */
  id: string;
  value: ProductOption | null;
  onChange: (product: ProductOption | null) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
};

const SEARCH_DELAY_MS = 300;
const OPTION_LIMIT = 8;

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 aria-invalid:border-red-400 disabled:bg-slate-50";

/** Pilih satu produk aktif dengan pencarian nama (GET /admin/products). */
export function ProductSelect({ id, value, onChange, invalid, describedBy, disabled }: Props) {
  const listId = useId();
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(term.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [term]);

  const { data, isFetching, isError, error } = useQuery({
    queryKey: ["admin-product-options", debounced],
    queryFn: async () => {
      const { data } = await api.get<Paginated<AdminProductRow>>("/admin/products", {
        params: { search: debounced || undefined, status: "active", limit: OPTION_LIMIT },
      });
      return data.items;
    },
    enabled: open && !value,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const options = data ?? [];

  function select(product: AdminProductRow) {
    onChange({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl });
    setOpen(false);
    setTerm("");
  }

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2">
        <ProductThumb url={value.imageUrl} name={value.name} className="size-9" />
        <div className="min-w-0 flex-1">
          <p id={id} className="truncate text-sm font-medium">
            {value.name}
          </p>
          <p className="text-xs text-slate-500">{formatRupiah(value.price)}</p>
        </div>
        {!disabled && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
          >
            <X className="size-3.5" />
            Ganti
          </button>
        )}
      </div>
    );
  }

  const showList = open && !disabled;
  const activeOption = options[activeIndex];

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" />
      <input
        id={id}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && activeOption ? `${listId}-${activeOption.id}` : undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        disabled={disabled}
        value={term}
        placeholder="Cari nama produk"
        autoComplete="off"
        onChange={(e) => {
          setTerm(e.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        // Tunda supaya klik pada opsi sempat diproses.
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActiveIndex((i) => Math.min(i + 1, options.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter" && showList && activeOption) {
            // Jangan submit form saat memilih produk.
            e.preventDefault();
            select(activeOption);
          } else if (e.key === "Escape" && showList) {
            // Esc menutup daftar, bukan dialog.
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className={`${inputClass} pl-9`}
      />

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Pilihan produk"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {isError ? (
            <li className="px-3 py-2 text-sm text-red-600">{getErrorMessage(error, "Gagal memuat produk")}</li>
          ) : options.length === 0 ? (
            <li className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500">
              {isFetching ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Mencari...
                </>
              ) : (
                "Produk tidak ditemukan"
              )}
            </li>
          ) : (
            options.map((product, i) => (
              <li
                key={product.id}
                id={`${listId}-${product.id}`}
                role="option"
                aria-selected={i === activeIndex}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(product)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${
                  i === activeIndex ? "bg-emerald-50" : ""
                }`}
              >
                <ProductThumb url={product.imageUrl} name={product.name} className="size-8" />
                <span className="min-w-0 flex-1 truncate">{product.name}</span>
                <span className="shrink-0 tabular-nums text-slate-500">{formatRupiah(product.price)}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
