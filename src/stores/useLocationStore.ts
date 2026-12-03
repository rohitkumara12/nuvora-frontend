import { create } from 'zustand';
import type { SelectedLocation } from '../components/feature1-sprint1/homepage/location.types';

interface UseLocationStore {
  location: SelectedLocation | null;
  setLocation: (location: SelectedLocation | null) => void;
}

export const useLocationStore = create<UseLocationStore>((set) => ({
  location: null,
  setLocation: (location) => set(() => ({ location })),
}));