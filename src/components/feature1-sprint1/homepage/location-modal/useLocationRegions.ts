'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import type { Region } from './location-modal.types';
import { getProvinces, getRegencies } from './location-modal.api';

// REGION ERROR
function handleRegionError(error: unknown, message: string) {
  if (!axios.isCancel(error)) {
    alert(message);
  }
}

// PROVINCES
function useProvinces(isOpen: boolean) {
  const [provinces, setProvinces] = useState<Region[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    getProvinces(controller.signal)
      .then(setProvinces)
      .catch((error) =>
        handleRegionError(error, 'Gagal mengambil data provinsi.'),
      );
    return () => controller.abort();
  }, [isOpen]);
  return provinces;
}

// FETCH REGENCIES
function fetchRegencies(
  provinceId: string,
  setRegencies: (regions: Region[]) => void,
) {
  const controller = new AbortController();
  getRegencies(provinceId, controller.signal)
    .then(setRegencies)
    .catch((error) =>
      handleRegionError(error, 'Gagal mengambil data kota/kabupaten.'),
    );
  return () => controller.abort();
}

// REGENCIES
function useRegencies(isOpen: boolean, provinceId: string) {
  const [regencies, setRegencies] = useState<Region[]>([]);

  useEffect(() => {
    if (!isOpen || !provinceId) return;
    return fetchRegencies(provinceId, setRegencies);
  }, [isOpen, provinceId]);

  return { regencies, setRegencies };
}

// REGION STATE
function useRegionState() {
  const [provinceId, setProvinceId] = useState('');
  const [regencyId, setRegencyId] = useState('');

  return { provinceId, setProvinceId, regencyId, setRegencyId };
}

// LOCATION REGIONS
export function useLocationRegions(isOpen: boolean) {
  const state = useRegionState();
  const provinces = useProvinces(isOpen);
  const { regencies, setRegencies } = useRegencies(
    isOpen,
    state.provinceId,
  );
  const province = provinces.find((item) => item.id === state.provinceId);
  const regency = regencies.find((item) => item.id === state.regencyId);

  return { ...state, provinces, regencies, setRegencies, province, regency };
}