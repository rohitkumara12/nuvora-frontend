'use client';

import type { SelectedLocation } from './location.types';
import { useState } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import LocationModal from './LocationModal';
import { useLocationStore } from '../../../stores/useLocationStore';

interface LocationContentProps {
  location: SelectedLocation | null;
  onOpen: () => void;
}

interface LocationButtonProps {
  hasLocation: boolean;
  onOpen: () => void;
}

// LOCATION ICON
function LocationIcon() {
  return (
    <div className="flex items-center justify-center shrink-0 w-fit h-fit">
      <MapPin size={22} strokeWidth={1.8} className="text-[#166534]" />
    </div>
  );
}

// LOCATION INFORMATION
function LocationInformation({ address }: { address?: string }) {
  return (
    <div className="flex flex-col items-start w-fit h-fit gap-0.5">
      <span className="font-normal text-xs text-[#6B7280] leading-4">
        Lokasi Pengiriman
      </span>
      <span className="font-semibold text-sm text-[#166534] leading-5">
        {address || 'Pilih lokasi pengiriman Anda'}
      </span>
    </div>
  );
}

// LEFT CONTAINER
function LocationLeft({ address }: { address?: string }) {
  return (
    <div className="flex items-center w-fit h-fit gap-3">
      <LocationIcon />
      <LocationInformation address={address} />
    </div>
  );
}

// LOCATION BUTTON LABEL
function LocationButtonLabel({ hasLocation }: { hasLocation: boolean }) {
  return (
    <span className="font-semibold text-sm text-[#166534] leading-5">
      {hasLocation ? 'Ubah Lokasi' : 'Pilih Lokasi'}
    </span>
  );
}

// CHANGE LOCATION BUTTON
function LocationButton({ hasLocation, onOpen }: LocationButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center justify-center w-fit h-fit gap-2 px-4 py-2 rounded-lg border border-[#166534] bg-white cursor-pointer whitespace-nowrap hover:bg-[#DCFCE7]"
    >
      <LocationButtonLabel hasLocation={hasLocation} />
      <ChevronDown size={16} strokeWidth={2} className="text-[#166534]" />
    </button>
  );
}

// RIGHT CONTAINER
function LocationRight(props: LocationButtonProps) {
  return (
    <div className="flex items-center shrink-0 w-fit h-fit">
      <LocationButton {...props} />
    </div>
  );
}

// LOCATION CONTAINER
function LocationContent({ location, onOpen }: LocationContentProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full h-fit gap-3 px-4 md:px-8 py-3">
      <LocationLeft address={location?.address} />
      <LocationRight hasLocation={Boolean(location)} onOpen={onOpen} />
    </div>
  );
}

// LOCATION SECTION
function LocationSection(props: LocationContentProps) {
  return (
    <section className="flex flex-col items-start w-full h-fit border-b border-[#E5E7EB] bg-[#F0FDF4]">
      <div className="w-full max-w-7xl mx-auto">
        <LocationContent {...props} />
      </div>
    </section>
  );
}

// LOCATION BAR STATE
function useLocationBar() {
  const [isOpen, setIsOpen] = useState(false);
  const { location, setLocation } = useLocationStore();

  function handleLocationSelect(location: SelectedLocation) {
    setLocation(location);
    setIsOpen(false);
  }

  return { isOpen, setIsOpen, location, handleLocationSelect };
}

// LOCATION BAR
export default function LocationBar() {
  const { isOpen, setIsOpen, location, handleLocationSelect } =
    useLocationBar();
  return (
    <>
      <LocationSection location={location} onOpen={() => setIsOpen(true)} />
      <LocationModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onLocationSelect={handleLocationSelect}
      />
    </>
  );
}