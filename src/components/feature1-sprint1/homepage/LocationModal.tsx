"use client";

import {
  X,
  LocateFixed,
  ChevronDown,
  Search,
  Info,
} from "lucide-react";

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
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
      <button type="button" onClick={onClose} aria-label="Tutup modal"
        className="cursor-pointer p-1 text-[#65766A]">
        <X size={18} />
      </button>
    </div>
  );
}

function CurrentLocationButton() {
  return (
    <button type="button"
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E7F4DB] px-4 py-3 font-semibold text-[#06472E]">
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

interface LocationSelectProps {
  label: string;
  placeholder: string;
}

function LocationSelect({ label, placeholder }: LocationSelectProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-[#17251C]">{label}</span>
      <div className="relative">
        <select defaultValue=""
          className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-[#F2F6F0] px-3 pr-10 text-sm text-[#34443A] outline-none">
          <option value="" disabled>{placeholder}</option>
        </select>
        <ChevronDown size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#65766A]" />
      </div>
    </label>
  );
}

function AddressSearch() {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-[#17251C]">
        Cari Alamat
      </span>
      <div className="relative">
        <Search size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65766A]" />
        <input type="text" placeholder="Masukkan nama jalan atau lokasi"
          className="h-10 w-full rounded-xl bg-[#F2F6F0] pl-10 pr-3 text-sm outline-none placeholder:text-[#65766A]" />
      </div>
    </label>
  );
}

function LocationForm() {
  return (
    <div className="flex flex-col gap-3">
      <LocationSelect
        label="Provinsi"
        placeholder="Pilih Provinsi"
      />
      <LocationSelect
        label="Kota/Kabupaten"
        placeholder="Pilih Kota/Kabupaten"
      />
      <AddressSearch />
    </div>
  );
}

function LocationNotice() {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-[#F2F6F0] p-3">
      <Info size={16} className="mt-0.5 shrink-0 text-[#F59E0B]" />
      <p className="text-xs leading-4 text-[#65766A]">
        Jika Anda tidak menentukan lokasi, produk dari toko utama
        akan ditampilkan secara otomatis.
      </p>
    </div>
  );
}

function ModalActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex w-full gap-3">
      <button type="button" onClick={onClose}
        className="cursor-pointer rounded-xl bg-[#E3EFE2] px-5 py-2.5 text-sm font-semibold text-[#17251C]">
        Batal
      </button>
      <button type="button" disabled
        className="flex-1 rounded-xl bg-[#033D26] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-70">
        Simpan Lokasi
      </button>
    </div>
  );
}

export default function LocationModal({ isOpen, onClose }: LocationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Tentukan Lokasi Anda"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <ModalHeader onClose={onClose} />
        <div className="flex w-full flex-col gap-4 p-6">
          <CurrentLocationButton />
          <LocationDivider />
          <LocationForm />
          <LocationNotice />
          <ModalActions onClose={onClose} />
        </div>
      </div>
    </div>
  );
}