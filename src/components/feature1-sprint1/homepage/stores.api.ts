import { axiosInstance } from '../../../lib/axios-instance.lib';
import type { StoreResponse } from './location.types';

export async function getMainStore() {
  const response = await axiosInstance.get<StoreResponse>(
    '/stores/main',
  );

  return response.data.data;
}

export async function getNearestStore(
  latitude: number,
  longitude: number,
) {
  const response = await axiosInstance.get<StoreResponse>(
    '/stores/nearest',
    {
      params: { latitude, longitude },
    },
  );

  return response.data.data;
}