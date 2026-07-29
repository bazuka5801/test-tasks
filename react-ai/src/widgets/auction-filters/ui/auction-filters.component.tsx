import { Paper } from '@mantine/core';
import { useAuctionsFilters } from '../model/use-filters-sync';
import { AuctionFiltersForm } from './auction-filters-form.component';

/** Панель фильтров для desktop (на mobile — Drawer). */
export function AuctionFilters() {
  const { search, setFilters, resetFilters } = useAuctionsFilters();

  return (
    <Paper withBorder radius="md" p="md" visibleFrom="md">
      <AuctionFiltersForm value={search} onChange={setFilters} onReset={resetFilters} />
    </Paper>
  );
}
