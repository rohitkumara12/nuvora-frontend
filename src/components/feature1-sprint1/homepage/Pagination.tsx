'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocationStore } from '../../../stores/useLocationStore';
import { useStoreSelection } from './useStoreSelection';

const pages = [1, 2, 3, 4, '...', 18];

const previousClass =
  'flex h-8 items-center justify-center rounded-lg bg-white px-2 text-xs font-medium text-gray-400 sm:px-3';

const nextClass =
  'flex h-8 items-center justify-center rounded-lg bg-white px-2 text-xs font-semibold text-[#003C21] sm:px-3';

const pageClass =
  'flex h-8 min-w-7 items-center justify-center rounded-lg px-1 text-xs font-semibold sm:min-w-8 sm:px-2';

function PreviousButton() {
  return (
    <button
      type="button"
      disabled
      aria-label="Sebelumnya"
      className={previousClass}
    >
      <ChevronLeft size={16} className="sm:hidden" />
      <span className="hidden sm:inline">Sebelumnya</span>
    </button>
  );
}

function NextButton() {
  return (
    <button
      type="button"
      disabled
      aria-label="Selanjutnya"
      className={nextClass}
    >
      <ChevronRight size={16} className="sm:hidden" />
      <span className="hidden sm:inline">Selanjutnya</span>
    </button>
  );
}

function PageButton({ page }: { page: number | string }) {
  const color =
    page === 1 ? 'bg-[#003C21] text-white' : 'bg-white text-[#003C21]';
  return (
    <button
      type="button"
      disabled
      aria-current={page === 1 ? 'page' : undefined}
      className={`${pageClass} ${color}`}
    >
      {page}
    </button>
  );
}

function PaginationButtons() {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2">
      <PreviousButton />
      {pages.map((page) => (
        <PageButton key={page} page={page} />
      ))}
      <NextButton />
    </div>
  );
}

function PaginationInformation() {
  return (
    <p className="text-center text-xs text-[#647067] md:text-left">
      Menampilkan <span className="font-semibold">1–8</span> dari{' '}
      <span className="font-semibold">142</span> produk segar
    </p>
  );
}

function PaginationContent() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 pb-16 md:flex-row lg:px-12">
      <PaginationInformation />
      <PaginationButtons />
    </div>
  );
}

export default function Pagination() {
  const { location } = useLocationStore();
  const { data, isPending, isError } = useStoreSelection(location);

  if (isPending || isError || !data || !data.isServiceAvailable) {
    return null;
  }

  return <PaginationContent />;
}
