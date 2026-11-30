import type { ModalActionsProps } from './location-modal.types';

type SaveButtonProps = Omit<ModalActionsProps, 'onClose'>;

// CANCEL BUTTON
function CancelButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="cursor-pointer rounded-xl bg-[#E3EFE2] px-5 py-2.5 text-sm font-semibold text-[#17251C]"
    >
      Batal
    </button>
  );
}

// SAVE BUTTON
function SaveButton({ onSave, disabled, isLoading }: SaveButtonProps) {
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={disabled || isLoading}
      className="flex-1 cursor-pointer rounded-xl bg-[#033D26] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isLoading ? 'Mencari Lokasi...' : 'Simpan Lokasi'}
    </button>
  );
}

// MODAL ACTIONS
export default function ModalActions(props: ModalActionsProps) {
  return (
    <div className="flex w-full gap-3">
      <CancelButton onClose={props.onClose} />
      <SaveButton {...props} />
    </div>
  );
}