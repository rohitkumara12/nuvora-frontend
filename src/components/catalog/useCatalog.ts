'use client';

import { useSearchParams } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { pageParamSchema, type SearchParams } from '@/lib/pagination';
import { getCatalogCategories, getCatalogProducts } from './catalog.api';
import type { CatalogFilters } from './catalog.types';

const optionalText = z
  .string()
  .trim()
  .max(100)
  .optional()
  .catch(undefined)
  .transform((v) => v || undefined);

/** Filter dari URL. Nilai yang tidak valid diabaikan (bukan error), karena URL bisa diketik manual. */
const filterSchema = z.object({
  page: pageParamSchema,
  search: optionalText,
  category: optionalText,
});

/** Harus dipanggil di dalam <Suspense> karena memakai useSearchParams. */
export function useCatalogFilters() {
  const searchParams = useSearchParams();
  const filters: CatalogFilters = filterSchema.parse({
    page: searchParams.get('page') ?? undefined,
    search: searchParams.get('search') ?? undefined,
    category: searchParams.get('category') ?? undefined,
  });
  const params: SearchParams = Object.fromEntries(searchParams);

  return { filters, params };
}

export function useCatalogProducts(
  storeId: string | undefined,
  filters: CatalogFilters,
  limit: number,
) {
  return useQuery({
    queryKey: [
      'catalog-products',
      storeId,
      filters.search,
      filters.category,
      filters.page,
      limit,
    ],
    queryFn: () => getCatalogProducts(storeId!, filters, limit),
    enabled: Boolean(storeId),
    placeholderData: keepPreviousData,
  });
}

export function useCatalogCategories() {
  return useQuery({
    queryKey: ['catalog-categories'],
    queryFn: getCatalogCategories,
    staleTime: 5 * 60 * 1000,
  });
}
