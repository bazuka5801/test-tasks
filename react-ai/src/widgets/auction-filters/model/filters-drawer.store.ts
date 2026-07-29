import { create } from 'zustand';

interface FiltersDrawerState {
  opened: boolean;
  open: () => void;
  close: () => void;
}

/** Точечный UI-state (Zustand): мобильный Drawer с фильтрами. */
export const useFiltersDrawerStore = create<FiltersDrawerState>((set) => ({
  opened: false,
  open: () => set({ opened: true }),
  close: () => set({ opened: false }),
}));
