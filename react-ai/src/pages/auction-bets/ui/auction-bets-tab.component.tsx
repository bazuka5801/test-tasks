import { Alert, Skeleton, Stack } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { auctionBetsQuery } from '@/entities/bet/api/bet.queries';
import { ApiError } from '@/shared/api/http-client';
import { EmptyState } from '@/shared/ui/empty-state.component';
import { ErrorState } from '@/shared/ui/error-state.component';
import { BetsTable } from '@/widgets/bets-table/ui/bets-table.component';

const routeApi = getRouteApi('/auctions/$auctionUuid/bets');

/** Таб «Ставки» со своим URL: /auctions/:uuid/bets */
export function AuctionBetsTab() {
  const { auctionUuid } = routeApi.useParams();
  const { data: detail } = useQuery(auctionDetailQuery(auctionUuid));
  const betsHidden = detail?.restrictions.hide_bets_history ?? false;

  const query = useQuery({
    ...auctionBetsQuery(auctionUuid),
    enabled: detail !== undefined && !betsHidden,
  });

  if (betsHidden) {
    return (
      <Alert color="yellow" variant="light" title="История ставок скрыта">
        Организатор скрыл историю ставок по этому аукциону. Вы по-прежнему можете
        сделать свою ставку, если торги активны.
      </Alert>
    );
  }

  if (query.isPending) {
    return (
      <Stack gap="xs">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} height={40} />
        ))}
      </Stack>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Не удалось загрузить ставки"
        message={query.error instanceof ApiError ? query.error.message : undefined}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data || query.data.items.length === 0) {
    return (
      <EmptyState
        title="Ставок пока нет"
        description="Станьте первым участником — сделайте ставку"
      />
    );
  }

  return <BetsTable bets={query.data} />;
}
