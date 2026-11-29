'use client';

import { useState } from 'react';
import type { SelectedLocation } from '../location.types';
import { useAddressSearch, type AddressResult } from '../useAddressSearch';
import { useLocationRegions } from './useLocationRegions';

type LocationRegions = ReturnType<typeof useLocationRegions>;
type AddressState = ReturnType<typeof useAddressState>;

// ADDRESS STATE
function useAddressState() {
  const [address, setAddress] = useState('');
  const [selectedAddress, setSelectedAddress] =
    useState<AddressResult | null>(null);

  return { address, setAddress, selectedAddress, setSelectedAddress };
}

// ADDRESS HANDLERS
function createAddressHandlers(state: AddressState) {
  function handleAddressChange(value: string) {
    state.setAddress(value);
    state.setSelectedAddress(null);
  }

  function handleAddressSelect(result: AddressResult) {
    state.setAddress(result.formatted);
    state.setSelectedAddress(result);
  }

  return { handleAddressChange, handleAddressSelect };
}

// REGION HANDLERS
function createRegionHandlers(
  regions: LocationRegions,
  resetAddress: () => void,
) {
  function handleProvinceChange(value: string) {
    regions.setProvinceId(value);
    regions.setRegencyId('');
    regions.setRegencies([]);
    resetAddress();
  }
  function handleRegencyChange(value: string) {
    regions.setRegencyId(value);
    resetAddress();
  }
  return { handleProvinceChange, handleRegencyChange };
}

// ADDRESS SEARCH
function useLocationAddressSearch(
  isOpen: boolean,
  regions: LocationRegions,
  state: AddressState,
) {
  const { province, regency } = regions;
  const { address, selectedAddress } = state;
  const query = `${address.trim()}, ${regency?.name}, ${province?.name}, Indonesia`;
  const enabled =
    isOpen && !!province && !!regency &&
    address.trim().length >= 3 && !selectedAddress;

  return useAddressSearch(query, enabled);
}

// SAVE LOCATION
function saveLocation(
  selectedAddress: AddressResult | null,
  onLocationSelect: (location: SelectedLocation) => void,
) {
  if (!selectedAddress) return;

  onLocationSelect({
    address: selectedAddress.formatted,
    latitude: selectedAddress.geometry.lat,
    longitude: selectedAddress.geometry.lng,
  });
}

// FORM HANDLERS
function createFormHandlers(
  regions: LocationRegions,
  state: AddressState,
  onLocationSelect: (location: SelectedLocation) => void,
) {
  const addressHandlers = createAddressHandlers(state);
  const regionHandlers = createRegionHandlers(
    regions,
    () => addressHandlers.handleAddressChange(''),
  );
  const handleSaveLocation = () =>
    saveLocation(state.selectedAddress, onLocationSelect);

  return { ...addressHandlers, ...regionHandlers, handleSaveLocation };
}

// LOCATION FORM
export function useLocationForm(
  isOpen: boolean,
  onLocationSelect: (location: SelectedLocation) => void,
) {
  const regions = useLocationRegions(isOpen);
  const state = useAddressState();
  const search = useLocationAddressSearch(isOpen, regions, state);
  const handlers = createFormHandlers(regions, state, onLocationSelect);

  return { ...regions, ...state, ...search, ...handlers };
}