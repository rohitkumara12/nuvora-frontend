import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildHref, getPageItems, type PaginationMeta, type SearchParams } from "@/lib/pagination";

type PaginationProps = {
  meta: PaginationMeta;
  /** Path halaman, mis. "/admin/users". */
  pathname: string;
  /** Query saat ini; filter lain (search, role, ...) tetap dipertahankan saat ganti halaman. */
  searchParams: SearchParams;
  /** Kata benda untuk ringkasan, mis. "pengguna". */
  itemLabel?: string;
};

/**
 * Pagination berbasis URL (`?page=`), jadi bisa di-bookmark, dibagikan, dan
 * tombol Back browser tetap berfungsi. Bisa dipakai di Server Component.
 */
export function Pagination({ meta, pathname, searchParams, itemLabel = "data" }: PaginationProps) {
  const { page, limit, total, totalPages, hasPrev, hasNext } = meta;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const href = (p: number) => buildHref(pathname, searchParams, { page: p === 1 ? null : p });

  const base = "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm";
  const idle = `${base} text-slate-700 hover:bg-slate-100`;
  const disabled = `${base} cursor-not-allowed text-slate-300`;

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3"
    >
      <p className="text-xs text-slate-500">
        {total === 0 ? (
          `Tidak ada ${itemLabel}`
        ) : (
          <>
            Menampilkan <span className="font-medium text-slate-700">{from}–{to}</span> dari{" "}
            <span className="font-medium text-slate-700">{total.toLocaleString("id-ID")}</span> {itemLabel}
          </>
        )}
      </p>

      {totalPages > 1 && (
        <ul className="flex items-center gap-1">
          <li>
            {hasPrev ? (
              <Link href={href(page - 1)} className={idle} aria-label="Halaman sebelumnya">
                <ChevronLeft className="size-4" />
              </Link>
            ) : (
              <span className={disabled} aria-hidden>
                <ChevronLeft className="size-4" />
              </span>
            )}
          </li>

          {getPageItems(page, totalPages).map((item, i) =>
            item === "…" ? (
              <li key={`gap-${i}`} className="px-1 text-sm text-slate-400" aria-hidden>
                …
              </li>
            ) : (
              <li key={item}>
                <Link
                  href={href(item)}
                  aria-current={item === page ? "page" : undefined}
                  className={item === page ? `${base} bg-emerald-600 font-medium text-white` : idle}
                >
                  {item}
                </Link>
              </li>
            ),
          )}

          <li>
            {hasNext ? (
              <Link href={href(page + 1)} className={idle} aria-label="Halaman berikutnya">
                <ChevronRight className="size-4" />
              </Link>
            ) : (
              <span className={disabled} aria-hidden>
                <ChevronRight className="size-4" />
              </span>
            )}
          </li>
        </ul>
      )}
    </nav>
  );
}
