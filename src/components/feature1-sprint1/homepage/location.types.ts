export interface SelectedLocation {
  address: string;
  latitude: number;
  longitude: number;
}

export interface Store {
  id: string;
  name: string;
  addressLine: string;
  cityId: number;
  latitude: string;
  longitude: string;
  maxDistanceKm: number;
  isMain: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface StoreSelection {
  store: Store;
  distanceKm: number | null;
  isServiceAvailable: boolean;
}

export interface StoreResponse {
  success: boolean;
  message: string;
  data: StoreSelection;
}