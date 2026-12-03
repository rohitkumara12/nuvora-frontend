import axios from 'axios';
import type { Region } from './location-modal.types';
import type { SelectedLocation } from '../location.types';

const REGION_API = 'https://www.emsifa.com/api-wilayah-indonesia/api';

// GET PROVINCES
export async function getProvinces(signal: AbortSignal) {
  const response = await axios.get<Region[]>(
    `${REGION_API}/provinces.json`,
    { signal },
  );
  return response.data;
}

// GET REGENCIES
export async function getRegencies(
  provinceId: string,
  signal: AbortSignal,
) {
  const response = await axios.get<Region[]>(
    `${REGION_API}/regencies/${provinceId}.json`,
    { signal },
  );
  return response.data;
}

// REVERSE GEOCODING
async function getAddress(query: string) {
  const response = await axios.get('/api/geocoding', {
    params: { q: query },
  });
  const result = response.data[0];

  if (!result) throw new Error('Alamat tidak ditemukan.');

  return result.formatted as string;
}

// RESOLVE CURRENT LOCATION
async function resolveCurrentLocation(
  position: GeolocationPosition,
  onLocationSelect: (location: SelectedLocation) => void,
) {
  try {
    const { latitude, longitude } = position.coords;
    const address = await getAddress(`${latitude},${longitude}`);
    onLocationSelect({ address, latitude, longitude });
  } catch {
    alert('Gagal mendapatkan informasi alamat.');
  }
}

// CURRENT LOCATION
export function handleCurrentLocation(
  onLocationSelect: (location: SelectedLocation) => void,
) {
  if (!navigator.geolocation) {
    alert('Browser tidak mendukung geolocation.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => resolveCurrentLocation(position, onLocationSelect),
    () => alert('Gagal mendapatkan lokasi. Periksa izin lokasi.'),
  );
}