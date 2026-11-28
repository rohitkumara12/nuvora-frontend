'use client';

import { useQuery } from '@tanstack/react-query';
import { getMainStore, getNearestStore } from './stores.api';
import type { SelectedLocation } from './location.types';

export function useStoreSelection(location: SelectedLocation | null) {
  return useQuery({
    queryKey: ['store-selection', location?.latitude, location?.longitude],
    queryFn: () =>
      location
        ? getNearestStore(location.latitude, location.longitude)
        : getMainStore(),
  });
}