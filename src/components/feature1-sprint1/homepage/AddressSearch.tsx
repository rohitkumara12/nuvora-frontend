'use client';

import { Search, MapPin } from 'lucide-react';
import type { AddressResult } from './useAddressSearch';

interface AddressSearchProps {
  value: string;
  onChange: (value: string) => void;
  results: AddressResult[];
  onSelect: (result: AddressResult) => void;
  isSearching: boolean;
  error: string;
  disabled: boolean;
}

type AddressInputProps = Pick<
  AddressSearchProps,
  'value' | 'onChange' | 'disabled'
>;

type AddressStatusProps = Pick<AddressSearchProps, 'isSearching' | 'error'>;

type AddressResultsProps = Pick<
  AddressSearchProps,
  'results' | 'onSelect' | 'isSearching'
>;

interface AddressResultItemProps {
  result: AddressResult;
  onSelect: (result: AddressResult) => void;
}

const inputClass =
  'h-10 w-full rounded-xl bg-[#F2F6F0] pl-10 pr-3 text-sm text-[#34443A] outline-none placeholder:text-[#65766A] disabled:opacity-70';

const resultsClass =
  'mt-1 max-h-28 overflow-y-auto rounded-xl border border-[#E2E8E0] bg-white shadow-lg md:max-h-36 lg:absolute lg:left-0 lg:right-0 lg:top-full lg:z-20 lg:max-h-48';

const resultItemClass =
  'flex w-full cursor-pointer items-start gap-2 border-b border-[#E2E8E0] px-3 py-3 text-left text-sm text-[#34443A] last:border-b-0 hover:bg-[#F2F6F0]';

function AddressInput({ value, onChange, disabled }: AddressInputProps) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#65766A]"
      />
      <input
        id="address-search"
        type="text"
        value={value}
        disabled={disabled}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        placeholder="Masukkan nama jalan atau lokasi"
        className={inputClass}
      />
    </div>
  );
}

function AddressStatus({ isSearching, error }: AddressStatusProps) {
  return (
    <>
      {isSearching && (
        <p className="px-2 py-2 text-xs text-[#65766A]">Mencari alamat...</p>
      )}
      {error && <p className="px-2 py-2 text-xs text-red-600">{error}</p>}
    </>
  );
}

function AddressResultItem({ result, onSelect }: AddressResultItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(result)}
      className={resultItemClass}
    >
      <MapPin size={16} className="mt-0.5 shrink-0 text-[#166534]" />
      <span>{result.formatted}</span>
    </button>
  );
}

function AddressResults({
  results,
  onSelect,
  isSearching,
}: AddressResultsProps) {
  if (isSearching || results.length === 0) return null;
  return (
    <div className={resultsClass}>
      {results.map((result, index) => (
        <AddressResultItem
          key={`${result.geometry.lat}-${result.geometry.lng}-${index}`}
          result={result}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export default function AddressSearch(props: AddressSearchProps) {
  return (
    <div className="relative flex flex-col gap-1">
      <label
        htmlFor="address-search"
        className="text-sm font-medium text-[#17251C]"
      >
        Cari Alamat
      </label>
      <AddressInput {...props} />
      <AddressStatus {...props} />
      <AddressResults {...props} />
    </div>
  );
}
