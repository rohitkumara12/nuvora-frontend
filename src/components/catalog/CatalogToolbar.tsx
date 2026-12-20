'use client';

import Form from 'next/form';
import Link from 'next/link';
import { Package, Search } from 'lucide-react';
import { buildHref, type SearchParams } from '@/lib/pagination';
import { useCatalogCategories } from './useCatalog';
import type { CatalogFilters } from './catalog.types';

const CATALOG_PATH = '/products';

const chipClass =
  'flex shrink-0 items-center whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold leading-4 tracking-[0.24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors sm:px-4';

function getChipClass(isActive: boolean) {
  const color = isActive
    ? 'bg-[#003C21] text-white'
    : 'bg-white text-[#003C21] hover:bg-green-50';

  return `${chipClass} ${color}`;
}

/**
 * Form GET: submit mengubah URL (?search=) dan otomatis kembali ke halaman 1.
 * Kategori yang sedang aktif ikut dikirim lewat input hidden.
 */
function CatalogSearch({ search, category }: Omit<CatalogFilters, 'page'>) {
  return (
    <Form
      action={CATALOG_PATH}
      key={search ?? ''}
      role="search"
      className="flex w-full gap-2"
    >
      <div className="relative flex-1">
        <Search
          size={18}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
        />
        <input
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          enterKeyHint="search"
          aria-label="Cari nama produk"
          placeholder="Cari nama produk..."
          className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white pl-10 pr-3 text-sm text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#003C21] focus:ring-2 focus:ring-[#003C21]/20"
        />
      </div>
      {category && <input type="hidden" name="category" value={category} />}
      <button
        type="submit"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#003C21] text-white hover:bg-[#00552F] sm:w-auto sm:px-4"
      >
        <Search size={18} aria-hidden />
        <span className="sr-only sm:not-sr-only sm:ml-2 sm:text-sm sm:font-semibold">
          Cari
        </span>
      </button>
    </Form>
  );
}

function CategoryChipsSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden pb-2" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-9 w-24 shrink-0 animate-pulse rounded-xl bg-white" />
      ))}
    </div>
  );
}

function CategoryFilter({
  params,
  active,
}: {
  params: SearchParams;
  active?: string;
}) {
  const { data, isPending, isError } = useCatalogCategories();

  if (isPending) return <CategoryChipsSkeleton />;
  // Kategori gagal dimuat: search tetap bisa dipakai, chip disembunyikan.
  if (isError) return null;

  const href = (category: string | null) =>
    buildHref(CATALOG_PATH, params, { category, page: null });

  return (
    <nav aria-label="Filter kategori" className="w-full min-w-0">
      <ul className="flex w-full min-w-0 gap-2 overflow-x-auto pb-2">
        <li>
          <Link
            href={href(null)}
            aria-current={!active ? 'true' : undefined}
            className={getChipClass(!active)}
          >
            Semua
          </Link>
        </li>
        {data.map((category) => {
          const isActive = active === category.slug;
          return (
            <li key={category.id}>
              <Link
                href={href(category.slug)}
                aria-current={isActive ? 'true' : undefined}
                className={getChipClass(isActive)}
              >
                {category.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ProductCount({ total }: { total: number }) {
  return (
    <p className="flex w-fit items-center gap-1 rounded-full bg-[#EAF7DE] px-3 py-1.5 text-xs font-semibold text-[#003C21]">
      <Package size={14} aria-hidden />
      {total.toLocaleString('id-ID')} produk
    </p>
  );
}

interface CatalogToolbarProps {
  filters: CatalogFilters;
  params: SearchParams;
  total?: number;
}

export default function CatalogToolbar({ filters, params, total }: CatalogToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <CatalogSearch search={filters.search} category={filters.category} />
      <CategoryFilter params={params} active={filters.category} />
      {total !== undefined && <ProductCount total={total} />}
    </div>
  );
}
