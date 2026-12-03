import { ChevronDown } from 'lucide-react';
import type { LocationSelectProps } from './location-modal.types';

type LocationOptionsProps = Pick<
  LocationSelectProps,
  'placeholder' | 'options'
>;

// SELECT OPTIONS
function LocationOptions({ placeholder, options }: LocationOptionsProps) {
  return (
    <>
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.name}
        </option>
      ))}
    </>
  );
}

// SELECT ICON
function SelectIcon() {
  return (
    <ChevronDown
      size={16}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#65766A]"
    />
  );
}

// SELECT INPUT
function SelectInput(props: LocationSelectProps) {
  return (
    <select
      value={props.value}
      disabled={props.disabled}
      onChange={(event) => props.onChange(event.target.value)}
      className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-[#F2F6F0] px-3 pr-10 text-sm text-[#34443A] outline-none disabled:cursor-not-allowed disabled:opacity-70"
    >
      <LocationOptions {...props} />
    </select>
  );
}

// LOCATION SELECT
export default function LocationSelect(props: LocationSelectProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-[#17251C]">{props.label}</span>
      <div className="relative">
        <SelectInput {...props} />
        <SelectIcon />
      </div>
    </label>
  );
}