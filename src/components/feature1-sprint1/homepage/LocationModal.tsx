'use client';

import ModalHeader from './location-modal/ModalHeader';
import LocationModalContent from './location-modal/LocationModalContent';
import { useLocationForm } from './location-modal/useLocationForm';
import type { LocationModalProps } from './location-modal/location-modal.types';

type LocationDialogProps = LocationModalProps & {
  form: ReturnType<typeof useLocationForm>;
};

// LOCATION DIALOG
function LocationDialog(props: LocationDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tentukan Lokasi Anda"
      className="max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] lg:overflow-visible"
    >
      <ModalHeader onClose={props.onClose} />
      <LocationModalContent {...props} />
    </div>
  );
}

// LOCATION MODAL
export default function LocationModal(props: LocationModalProps) {
  const form = useLocationForm(props.isOpen, props.onLocationSelect);

  if (!props.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <LocationDialog {...props} form={form} />
    </div>
  );
}