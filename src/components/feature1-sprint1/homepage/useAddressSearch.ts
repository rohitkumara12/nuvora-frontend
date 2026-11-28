'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export interface AddressResult {
  formatted: string;
  geometry: {
    lat: number;
    lng: number;
  };
}

export function useAddressSearch(query: string, enabled: boolean) {
  const [results, setResults] = useState<AddressResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled || !query.trim()) return;

    const controller = new AbortController();

    async function searchAddress() {
      setIsSearching(true);
      setError('');
      setResults([]);

      try {
        const response = await axios.get<AddressResult[]>('/api/geocoding', {
          params: { q: query },
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setResults(response.data);

          if (response.data.length === 0) {
            setError('Alamat tidak ditemukan.');
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
          setError('Gagal mencari alamat.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }

    const timer = setTimeout(searchAddress, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  return {
    results: enabled ? results : [],
    isSearching: enabled && isSearching,
    error: enabled ? error : '',
  };
}
