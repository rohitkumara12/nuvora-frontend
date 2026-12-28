'use client';

import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { getProductDetail } from './product-detail.api';

export function isNotFoundError(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

export function useProductDetail(slug: string, storeId: string | undefined) {
  return useQuery({
    queryKey: ['product-detail', slug, storeId],
    queryFn: () => getProductDetail(slug, storeId!),
    enabled: Boolean(storeId),
    // Produk tidak ditemukan tidak perlu dicoba ulang.
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 2,
  });
}
