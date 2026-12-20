import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildHref,
  getPageItems,
  type PaginationMeta,
  type SearchParams,
} from '@/lib/pagination';

const base =
  'flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-xs font-semibold sm:h-8 sm:min-w-8';
const idleClass = `${base} bg-white text-[#003C21] hover:bg-green-50`;
const activeClass = `${base} bg-[#003C21] text-white`;
const disabledClass = `${base} bg-white text-gray-400`;

interface CatalogPaginationProps {
  meta: PaginationMeta;
  params: SearchParams;
}

function PaginationInformation({ meta }: { meta: PaginationMeta }) {
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <p className="text-center text-xs text-[#647067] md:text-left">
      Menampilkan{' '}
      <span className="font-semibold">
        {from}–{to}
      </span>{' '}
      dari <span className="font-semibold">{meta.total.toLocaleString('id-ID')}</span>{' '}
      produk
    </p>
  );
}

/** Pagination berbasis URL (`?page=`), filter lain tetap dipertahankan. */
export default function CatalogPagination({ meta, params }: CatalogPaginationProps) {
  if (meta.total === 0) return null;

  const { page, totalPages, hasPrev, hasNext } = meta;
  const href = (p: number) =>
    buildHref('/products', params, { page: p === 1 ? null : p });

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex w-full flex-col items-center justify-between gap-4 md:flex-row"
    >
      <PaginationInformation meta={meta} />

      {totalPages > 1 && (
        <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
          <li>
            {hasPrev ? (
              <Link href={href(page - 1)} className={idleClass} aria-label="Halaman sebelumnya">
                <ChevronLeft size={16} />
              </Link>
            ) : (
              <span className={disabledClass} aria-hidden>
                <ChevronLeft size={16} />
              </span>
            )}
          </li>

          {getPageItems(page, totalPages).map((item, i) =>
            item === '…' ? (
              <li key={`gap-${i}`} className="px-1 text-xs text-[#647067]" aria-hidden>
                …
              </li>
            ) : (
              <li key={item}>
                <Link
                  href={href(item)}
                  aria-current={item === page ? 'page' : undefined}
                  className={item === page ? activeClass : idleClass}
                >
                  {item}
                </Link>
              </li>
            ),
          )}

          <li>
            {hasNext ? (
              <Link href={href(page + 1)} className={idleClass} aria-label="Halaman berikutnya">
                <ChevronRight size={16} />
              </Link>
            ) : (
              <span className={disabledClass} aria-hidden>
                <ChevronRight size={16} />
              </span>
            )}
          </li>
        </ul>
      )}
    </nav>
  );
}
