import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { AuctionsSearch } from '@/entities/auction/model/auctions-search.schema';

const listRouteApi = getRouteApi('/auctions');

/**
 * Единственный источник состояния фильтров — URL search params.
 * Любое изменение фильтра сбрасывает страницу на 1.
 */
export function useAuctionsFilters() {
  const search = listRouteApi.useSearch();
  const navigate = useNavigate();

  const setFilters = useCallback(
    (patch: Partial<AuctionsSearch>, opts?: { replace?: boolean }) => {
      void navigate({
        to: '/auctions',
        search: (prev) => ({ ...prev, ...patch, page: 1 }),
        replace: opts?.replace ?? false,
      });
    },
    [navigate],
  );

  const setPage = useCallback(
    (page: number) => {
      void navigate({ to: '/auctions', search: (prev) => ({ ...prev, page }) });
    },
    [navigate],
  );

  const resetFilters = useCallback(() => {
    void navigate({ to: '/auctions', search: { page: 1 } });
  }, [navigate]);

  return { search, setFilters, setPage, resetFilters };
}
