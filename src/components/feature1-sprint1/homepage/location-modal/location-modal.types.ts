import type { SelectedLocation } from '../location.types';

export interface Region {
  id: string;
  name: string;
}

export interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (location: SelectedLocation) => void;
}

export interface LocationSelectProps {
  label: string;
  placeholder: string;
  options: Region[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export interface CurrentLocationButtonProps {
  onLocationSelect: (location: SelectedLocation) => void;
  disabled: boolean;
}

export interface ModalActionsProps {
  onClose: () => void;
  onSave: () => void;
  disabled: boolean;
  isLoading: boolean;
}