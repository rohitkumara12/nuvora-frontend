import { Info } from 'lucide-react';
import AddressSearch from '../AddressSearch';
import CurrentLocationButton from './CurrentLocationButton';
import LocationSelect from './LocationSelect';
import ModalActions from './ModalActions';
import type { LocationModalProps } from './location-modal.types';
import type { useLocationForm } from './useLocationForm';

type LocationForm = ReturnType<typeof useLocationForm>;

interface LocationModalContentProps {
  form: LocationForm;
  onClose: LocationModalProps['onClose'];
  onLocationSelect: LocationModalProps['onLocationSelect'];
}

// LOCATION DIVIDER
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

// LOCATION NOTICE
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

// PROVINCE SELECT
function ProvinceSelect({ form }: { form: LocationForm }) {
  return (
    <LocationSelect
      label="Provinsi"
      placeholder="Pilih Provinsi"
      options={form.provinces}
      value={form.provinceId}
      onChange={form.handleProvinceChange}
      disabled={false}
    />
  );
}

// REGENCY SELECT
function RegencySelect({ form }: { form: LocationForm }) {
  return (
    <LocationSelect
      label="Kota/Kabupaten"
      placeholder="Pilih Kota/Kabupaten"
      options={form.regencies}
      value={form.regencyId}
      onChange={form.handleRegencyChange}
      disabled={!form.provinceId}
    />
  );
}

// ADDRESS FIELD
function AddressField({ form }: { form: LocationForm }) {
  return (
    <AddressSearch
      value={form.address}
      onChange={form.handleAddressChange}
      results={form.results}
      onSelect={form.handleAddressSelect}
      isSearching={form.isSearching}
      error={form.error}
      disabled={!form.provinceId || !form.regencyId}
    />
  );
}

// MANUAL LOCATION
function ManualLocation({ form }: { form: LocationForm }) {
  return (
    <div className="flex flex-col gap-3">
      <ProvinceSelect form={form} />
      <RegencySelect form={form} />
      <AddressField form={form} />
    </div>
  );
}


// LOCATION ACTIONS
function LocationActions({ form, onClose }: LocationModalContentProps) {
  return (
    <ModalActions
      onClose={onClose}
      onSave={form.handleSaveLocation}
      disabled={!form.selectedAddress}
      isLoading={false}
    />
  );
}

// MODAL CONTENT
export default function LocationModalContent(props: LocationModalContentProps) {
  return (
    <div className="flex w-full flex-col gap-4 p-6">
      <CurrentLocationButton
        onLocationSelect={props.onLocationSelect}
        disabled={false}
      />
      <LocationDivider />
      <ManualLocation form={props.form} />
      <LocationNotice />
      <LocationActions {...props} />
    </div>
  );
}