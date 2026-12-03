import { X } from 'lucide-react';

// MODAL TITLE
function ModalTitle() {
  return (
    <div>
      <h2 className="text-xl font-bold text-[#17251C]">
        Tentukan Lokasi Anda
      </h2>
      <p className="mt-1 text-xs text-[#65766A]">
        Pilih lokasi untuk menemukan toko Nuvora terdekat.
      </p>
    </div>
  );
}

// CLOSE BUTTON
function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Tutup modal"
      className="cursor-pointer p-1 text-[#65766A]"
    >
      <X size={18} />
    </button>
  );
}

// MODAL HEADER
export default function ModalHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex w-full items-start justify-between px-6 pt-6">
      <ModalTitle />
      <CloseButton onClose={onClose} />
    </div>
  );
}