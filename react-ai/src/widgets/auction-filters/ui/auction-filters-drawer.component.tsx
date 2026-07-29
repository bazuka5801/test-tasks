import { Button, Drawer, Indicator } from '@mantine/core';
import { hasActiveFilters } from '@/entities/auction/model/auctions-search.schema';
import { useFiltersDrawerStore } from '../model/filters-drawer.store';
import { useAuctionsFilters } from '../model/use-filters-sync';
import { AuctionFiltersForm } from './auction-filters-form.component';

/** Кнопка + Drawer фильтров для mobile. Открытие — Zustand-store. */
export function AuctionFiltersDrawer() {
  const { opened, open, close } = useFiltersDrawerStore();
  const { search, setFilters, resetFilters } = useAuctionsFilters();

  return (
    <>
      <Indicator disabled={!hasActiveFilters(search)} color="blue" hiddenFrom="md">
        <Button variant="light" onClick={open} hiddenFrom="md" fullWidth>
          Фильтры
        </Button>
      </Indicator>
      <Drawer opened={opened} onClose={close} title="Фильтры" position="bottom" size="auto">
        <AuctionFiltersForm value={search} onChange={setFilters} onReset={resetFilters} />
      </Drawer>
    </>
  );
}
