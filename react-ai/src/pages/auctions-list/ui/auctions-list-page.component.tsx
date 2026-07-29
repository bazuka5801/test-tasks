import { Box, Group, Pagination, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { useMemo } from 'react';
import { auctionListQuery } from '@/entities/auction/api/auction.queries';
import {
  hasActiveFilters,
} from '@/entities/auction/model/auctions-search.schema';
import { buildListRequest } from '@/entities/auction/model/build-list-request';
import { ApiError } from '@/shared/api/http-client';
import { EmptyState } from '@/shared/ui/empty-state.component';
import { ErrorState } from '@/shared/ui/error-state.component';
import { PageContainer } from '@/shared/ui/page-container.component';
import { AuctionCard } from '@/widgets/auction-card/ui/auction-card.component';
import { AuctionCardSkeleton } from '@/widgets/auction-card/ui/auction-card-skeleton.component';
import { AuctionFiltersDrawer } from '@/widgets/auction-filters/ui/auction-filters-drawer.component';
import { AuctionFilters } from '@/widgets/auction-filters/ui/auction-filters.component';
import { useAuctionsFilters } from '@/widgets/auction-filters/model/use-filters-sync';

const routeApi = getRouteApi('/auctions');

export function AuctionsListPage() {
  const search = routeApi.useSearch();
  const request = useMemo(() => buildListRequest(search), [search]);
  const query = useQuery(auctionListQuery(request));
  const { setPage, resetFilters } = useAuctionsFilters();

  const filtersActive = hasActiveFilters(search);

  return (
    <PageContainer>
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={2}>Грузовые аукционы</Title>
          {query.data && (
            <Text c="dimmed" size="sm">
              Найдено: {query.data.pagination.total}
            </Text>
          )}
        </Group>

        <AuctionFilters />
        <AuctionFiltersDrawer />

        {query.isPending && (
          <Stack gap="sm">
            {Array.from({ length: 5 }, (_, i) => (
              <AuctionCardSkeleton key={i} />
            ))}
          </Stack>
        )}

        {query.isError && (
          <ErrorState
            message={
              query.error instanceof ApiError ? query.error.message : 'Проверьте соединение'
            }
            onRetry={() => void query.refetch()}
          />
        )}

        {query.data && query.data.items.length === 0 && (
          <EmptyState
            title="Аукционы не найдены"
            description={
              filtersActive
                ? 'Попробуйте смягчить условия фильтров'
                : 'Сейчас нет доступных аукционов'
            }
            actionLabel={filtersActive ? 'Сбросить фильтры' : undefined}
            onAction={filtersActive ? resetFilters : undefined}
          />
        )}

        {query.data && query.data.items.length > 0 && (
          <Box
            style={{
              opacity: query.isFetching ? 0.6 : 1,
              transition: 'opacity 150ms ease',
            }}
          >
            <Stack gap="sm">
              {query.data.items.map((item) => (
                <AuctionCard key={item.uuid} item={item} />
              ))}
            </Stack>

            {query.data.pagination.total_pages > 1 && (
              <Group justify="center" mt="lg">
                <Pagination
                  value={query.data.pagination.page}
                  total={query.data.pagination.total_pages}
                  onChange={setPage}
                />
              </Group>
            )}
          </Box>
        )}
      </Stack>
    </PageContainer>
  );
}
