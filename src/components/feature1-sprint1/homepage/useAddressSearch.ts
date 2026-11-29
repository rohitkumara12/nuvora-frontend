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

interface AddressSearchState {
  results: AddressResult[];
  isSearching: boolean;
  error: string;
}

type SetSearchState = (state: AddressSearchState) => void;

const initialState: AddressSearchState = {
  results: [],
  isSearching: false,
  error: '',
};

async function fetchAddresses(query: string, signal: AbortSignal) {
  const response = await axios.get<AddressResult[]>('/api/geocoding', {
    params: { q: query },
    signal,
  });

  return response.data;
}

function getSuccessState(results: AddressResult[]): AddressSearchState {
  return {
    results,
    isSearching: false,
    error: results.length === 0 ? 'Alamat tidak ditemukan.' : '',
  };
}

function getErrorState(): AddressSearchState {
  return {
    results: [],
    isSearching: false,
    error: 'Gagal mencari alamat.',
  };
}

async function searchAddress(
  query: string,
  signal: AbortSignal,
  setState: SetSearchState,
) {
  setState({ ...initialState, isSearching: true });

  try {
    const results = await fetchAddresses(query, signal);
    if (!signal.aborted) setState(getSuccessState(results));
  } catch {
    if (!signal.aborted) setState(getErrorState());
  }
}

function scheduleSearch(query: string, setState: SetSearchState) {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    void searchAddress(query, controller.signal, setState);
  }, 500);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}

export function useAddressSearch(query: string, enabled: boolean) {
  const [state, setState] = useState<AddressSearchState>(initialState);

  useEffect(() => {
    if (!enabled || !query.trim()) return;

    return scheduleSearch(query, setState);
  }, [query, enabled]);

  return enabled && query.trim() ? state : initialState;
}
