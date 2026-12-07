import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { buildHref, type SearchParams } from "@/lib/pagination";

export type SortOrder = "asc" | "desc";

type SortableHeaderProps = {
  label: string;
  /** Nilai `sortBy` untuk kolom ini, mis. "name". */
  field: string;
  /** Sort yang sedang aktif (dari URL, sudah divalidasi). */
  sortBy: string;
  order: SortOrder;
  /** Sort default halaman; tidak ditulis ke URL supaya URL tetap bersih. */
  defaultSort: { sortBy: string; order: SortOrder };
  /** Arah pertama saat kolom diklik, mis. "desc" untuk tanggal (terbaru dulu). */
  firstOrder?: SortOrder;
  pathname: string;
  searchParams: SearchParams;
  className?: string;
  align?: "left" | "right";
};

/**
 * Header tabel yang bisa diklik untuk mengurutkan (?sortBy=&order=).
 * Klik kolom yang sama membalik arah; klik kolom lain mulai dari `firstOrder`.
 * Ganti urutan selalu kembali ke halaman 1. Berbasis link, jadi tetap jalan tanpa JavaScript.
 */
export function SortableHeader({
  label,
  field,
  sortBy,
  order,
  defaultSort,
  firstOrder = "asc",
  pathname,
  searchParams,
  className = "",
  align = "left",
}: SortableHeaderProps) {
  const active = sortBy === field;
  const nextOrder: SortOrder = active ? (order === "asc" ? "desc" : "asc") : firstOrder;
  const isDefault = field === defaultSort.sortBy && nextOrder === defaultSort.order;

  const href = buildHref(pathname, searchParams, {
    page: null,
    sortBy: isDefault ? null : field,
    order: isDefault ? null : nextOrder,
  });

  const Icon = !active ? ArrowUpDown : order === "asc" ? ArrowUp : ArrowDown;
  const directionLabel = nextOrder === "asc" ? "naik (A–Z / terlama)" : "turun (Z–A / terbaru)";

  return (
    <th
      scope="col"
      aria-sort={active ? (order === "asc" ? "ascending" : "descending") : "none"}
      className={`px-4 py-3 font-medium ${align === "right" ? "text-right" : ""} ${className}`}
    >
      <Link
        href={href}
        scroll={false}
        title={`Urutkan ${label.toLowerCase()} ${directionLabel}`}
        className={`group inline-flex items-center gap-1 rounded uppercase hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-500 ${
          active ? "text-slate-900" : ""
        }`}
      >
        {label}
        <Icon
          className={`size-3.5 shrink-0 ${active ? "text-emerald-600" : "text-slate-300 group-hover:text-slate-500"}`}
          aria-hidden
        />
      </Link>
    </th>
  );
}
