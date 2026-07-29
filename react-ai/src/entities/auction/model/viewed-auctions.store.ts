import { create } from 'zustand';

interface ViewedAuctionsState {
  viewed: Set<string>;
  markViewed: (uuid: string) => void;
}

/**
 * Точечный клиентский UI-state (Zustand): какие аукционы открывались
 * в этой сессии — карточки в списке подсвечиваются как просмотренные.
 */
export const useViewedAuctionsStore = create<ViewedAuctionsState>((set) => ({
  viewed: new Set<string>(),
  markViewed: (uuid) =>
    set((state) => {
      if (state.viewed.has(uuid)) return state;
      const viewed = new Set(state.viewed);
      viewed.add(uuid);
      return { viewed };
    }),
}));
