import { axiosInstance } from '../../lib/axios-instance.lib';
import type { ApiResponse } from '../catalog/catalog.types';
import type { ProductDetailData } from './product-detail.types';

export async function getProductDetail(slug: string, storeId: string) {
  const response = await axiosInstance.get<ApiResponse<ProductDetailData>>(
    `/products/${encodeURIComponent(slug)}`,
    { params: { storeId } },
  );

  return response.data.data;
}
