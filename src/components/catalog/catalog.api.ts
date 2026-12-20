import { axiosInstance } from '../../lib/axios-instance.lib';
import type {
  ApiResponse,
  CatalogCategory,
  CatalogFilters,
  CatalogProductsData,
} from './catalog.types';

export async function getCatalogProducts(
  storeId: string,
  filters: CatalogFilters,
  limit: number,
) {
  const response = await axiosInstance.get<ApiResponse<CatalogProductsData>>(
    '/products',
    {
      params: {
        storeId,
        limit,
        page: filters.page,
        search: filters.search,
        category: filters.category,
      },
    },
  );

  return response.data.data;
}

export async function getCatalogCategories() {
  const response =
    await axiosInstance.get<ApiResponse<CatalogCategory[]>>('/categories');

  return response.data.data;
}
