import { LocateFixed } from 'lucide-react';
import { handleCurrentLocation } from './location-modal.api';
import type { CurrentLocationButtonProps } from './location-modal.types';

// CURRENT LOCATION BUTTON
export default function CurrentLocationButton(props: CurrentLocationButtonProps) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={() => handleCurrentLocation(props.onLocationSelect)}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E7F4DB] px-4 py-3 font-semibold text-[#06472E] disabled:opacity-70"
    >
      <LocateFixed size={20} />
      Gunakan Lokasi Saya
    </button>
  );
}