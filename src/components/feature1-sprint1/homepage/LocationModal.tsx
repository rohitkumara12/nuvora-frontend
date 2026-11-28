'use client';

import AddressSearch from './AddressSearch';
import type { SelectedLocation } from './location.types';
import { useAddressSearch, type AddressResult } from './useAddressSearch';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { X, LocateFixed, ChevronDown, Info } from 'lucide-react';

const REGION_API = 'https://www.emsifa.com/api-wilayah-indonesia/api';

interface Region {
  id: string;
  name: string;
}

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: SelectedLocation) => void;
}

interface LocationSelectProps {
  label: string;
  placeholder: string;
  options: Region[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function ModalHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex w-full items-start justify-between px-6 pt-6">
      <div>
        <h2 className="text-xl font-bold text-[#17251C]">
          Tentukan Lokasi Anda
        </h2>
        <p className="mt-1 text-xs text-[#65766A]">
          Pilih lokasi untuk menemukan toko Nuvora terdekat.
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup modal"
        className="cursor-pointer p-1 text-[#65766A]"
      >
        <X size={18} />
      </button>
    </div>
  );
}

async function getAddress(query: string) {
  const response = await axios.get('/api/geocoding', {
    params: { q: query },
  });

  const result = response.data[0];

  if (!result) throw new Error('Alamat tidak ditemukan.');

  return result.formatted as string;
}

function handleCurrentLocation(
  onLocationSelect: (location: SelectedLocation) => void,
) {
  if (!navigator.geolocation) {
    alert('Browser tidak mendukung geolocation.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const address = await getAddress(`${latitude},${longitude}`);

        onLocationSelect({
          address,
          latitude,
          longitude,
        });
      } catch {
        alert('Gagal mendapatkan informasi alamat.');
      }
    },
    () => alert('Gagal mendapatkan lokasi. Periksa izin lokasi.'),
  );
}

function CurrentLocationButton({
  onLocationSelect,
  disabled,
}: {
  onLocationSelect: (location: SelectedLocation) => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => handleCurrentLocation(onLocationSelect)}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E7F4DB] px-4 py-3 font-semibold text-[#06472E] disabled:opacity-70"
    >
      <LocateFixed size={20} />
      Gunakan Lokasi Saya
    </button>
  );
}

function LocationDivider() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-[#E2E8E0]" />
      <span className="text-[11px] font-semibold text-[#65766A]">
        ATAU PILIH LOKASI SECARA MANUAL
      </span>
      <div className="h-px flex-1 bg-[#E2E8E0]" />
    </div>
  );
}

function LocationSelect({
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled,
}: LocationSelectProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-[#17251C]">{label}</span>
      <div className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-[#F2F6F0] px-3 pr-10 text-sm text-[#34443A] outline-none disabled:cursor-not-allowed disabled:opacity-70"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#65766A]"
        />
      </div>
    </label>
  );
}

function LocationNotice() {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-[#F2F6F0] p-3">
      <Info size={16} className="mt-0.5 shrink-0 text-[#F59E0B]" />
      <p className="text-xs leading-4 text-[#65766A]">
        Jika Anda tidak menentukan lokasi, produk dari toko utama akan
        ditampilkan secara otomatis.
      </p>
    </div>
  );
}

function ModalActions({
  onClose,
  onSave,
  disabled,
  isLoading,
}: {
  onClose: () => void;
  onSave: () => void;
  disabled: boolean;
  isLoading: boolean;
}) {
  return (
    <div className="flex w-full gap-3">
      <button
        type="button"
        onClick={onClose}
        className="cursor-pointer rounded-xl bg-[#E3EFE2] px-5 py-2.5 text-sm font-semibold text-[#17251C]"
      >
        Batal
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={disabled || isLoading}
        className="flex-1 cursor-pointer rounded-xl bg-[#033D26] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? 'Mencari Lokasi...' : 'Simpan Lokasi'}
      </button>
    </div>
  );
}

export default function LocationModal({
  isOpen,
  onClose,
  onLocationSelect,
}: LocationModalProps) {
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [regencies, setRegencies] = useState<Region[]>([]);
  const [provinceId, setProvinceId] = useState('');
  const [regencyId, setRegencyId] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressResult | null>(
    null,
  );

  const province = provinces.find((item) => item.id === provinceId);

  const regency = regencies.find((item) => item.id === regencyId);

  const query = `${address.trim()}, ${regency?.name}, ${province?.name}, Indonesia`;

  const { results, isSearching, error } = useAddressSearch(
    query,
    isOpen &&
      !!province &&
      !!regency &&
      address.trim().length >= 3 &&
      !selectedAddress,
  );

  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();

    axios
      .get<Region[]>(`${REGION_API}/provinces.json`, {
        signal: controller.signal,
      })
      .then((response) => setProvinces(response.data))
      .catch((error) => {
        if (!axios.isCancel(error)) {
          alert('Gagal mengambil data provinsi.');
        }
      });

    return () => controller.abort();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !provinceId) return;

    const controller = new AbortController();

    axios
      .get<Region[]>(`${REGION_API}/regencies/${provinceId}.json`, {
        signal: controller.signal,
      })
      .then((response) => setRegencies(response.data))
      .catch((error) => {
        if (!axios.isCancel(error)) {
          alert('Gagal mengambil data kota/kabupaten.');
        }
      });

    return () => controller.abort();
  }, [isOpen, provinceId]);

  function handleProvinceChange(value: string) {
    setProvinceId(value);
    setRegencyId('');
    setRegencies([]);
    setAddress('');
    setSelectedAddress(null);
  }

  function handleRegencyChange(value: string) {
    setRegencyId(value);
    setAddress('');
    setSelectedAddress(null);
  }

  function handleAddressChange(value: string) {
    setAddress(value);
    setSelectedAddress(null);
  }

  function handleAddressSelect(result: AddressResult) {
    setAddress(result.formatted);
    setSelectedAddress(result);
  }

  function handleSaveLocation() {
    if (!selectedAddress) return;

    onLocationSelect({
      address: selectedAddress.formatted,
      latitude: selectedAddress.geometry.lat,
      longitude: selectedAddress.geometry.lng,
    });
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tentukan Lokasi Anda"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] lg:overflow-visible"
      >
        <ModalHeader onClose={onClose} />

        <div className="flex w-full flex-col gap-4 p-6">
          <CurrentLocationButton
            onLocationSelect={onLocationSelect}
            disabled={isLoading}
          />

          <LocationDivider />

          <div className="flex flex-col gap-3">
            <LocationSelect
              label="Provinsi"
              placeholder="Pilih Provinsi"
              options={provinces}
              value={provinceId}
              onChange={handleProvinceChange}
              disabled={isLoading}
            />

            <LocationSelect
              label="Kota/Kabupaten"
              placeholder="Pilih Kota/Kabupaten"
              options={regencies}
              value={regencyId}
              onChange={handleRegencyChange}
              disabled={!provinceId || isLoading}
            />

            <AddressSearch
              value={address}
              onChange={handleAddressChange}
              results={results}
              onSelect={handleAddressSelect}
              isSearching={isSearching}
              error={error}
              disabled={!provinceId || !regencyId || isLoading}
            />
          </div>

          <LocationNotice />

          <ModalActions
            onClose={onClose}
            onSave={handleSaveLocation}
            disabled={!selectedAddress}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
