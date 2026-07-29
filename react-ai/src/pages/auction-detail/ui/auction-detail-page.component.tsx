import { Anchor, Group, Skeleton, Stack, Tabs, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import {
  getRouteApi,
  Link,
  Outlet,
  useMatchRoute,
  useNavigate,
} from '@tanstack/react-router';
import { useEffect } from 'react';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { useViewedAuctionsStore } from '@/entities/auction/model/viewed-auctions.store';
import { AuctionStatusBadge } from '@/entities/auction/ui/auction-status-badge.component';
import { AuctionTypeBadge } from '@/entities/auction/ui/auction-type-badge.component';
import { TradingStatusBadge } from '@/entities/auction/ui/trading-status-badge.component';
import { ApiError } from '@/shared/api/http-client';
import { formatDateTime } from '@/shared/lib/dates';
import { ErrorState } from '@/shared/ui/error-state.component';
import { PageContainer } from '@/shared/ui/page-container.component';

const routeApi = getRouteApi('/auctions/$auctionUuid');

/** Layout детальной страницы: шапка + табы (Информация / Ставки) + Outlet. */
export function AuctionDetailPage() {
  const { auctionUuid } = routeApi.useParams();
  const query = useQuery(auctionDetailQuery(auctionUuid));
  const navigate = useNavigate();
  const matchRoute = useMatchRoute();
  const markViewed = useViewedAuctionsStore((s) => s.markViewed);

  useEffect(() => markViewed(auctionUuid), [auctionUuid, markViewed]);

  const isBetsTab = Boolean(
    matchRoute({ to: '/auctions/$auctionUuid/bets', params: { auctionUuid } }),
  );

  return (
    <PageContainer>
      <Stack gap="md">
        <Anchor component={Link} to="/auctions" size="sm">
          ← К списку аукционов
        </Anchor>

        {query.isPending && (
          <Stack gap="sm">
            <Skeleton height={34} width="50%" />
            <Skeleton height={22} width="35%" />
            <Skeleton height={300} />
          </Stack>
        )}

        {query.isError && (
          <ErrorState
            title="Не удалось загрузить аукцион"
            message={
              query.error instanceof ApiError ? query.error.message : 'Проверьте соединение'
            }
            onRetry={() => void query.refetch()}
          />
        )}

        {query.data && (
          <>
            <Group gap="sm" wrap="wrap">
              <Title order={2}>Заявка {query.data.cargo_num}</Title>
              <AuctionTypeBadge type={query.data.auc_type} />
              <AuctionStatusBadge status={query.data.status} />
              <TradingStatusBadge status={query.data.trading.user_status} />
            </Group>

            {query.data.trading.ends_at && (
              <Text size="sm" c="dimmed">
                Торги до {formatDateTime(query.data.trading.ends_at)}
              </Text>
            )}

            <Tabs
              value={isBetsTab ? 'bets' : 'info'}
              onChange={(tab) => {
                void navigate({
                  to:
                    tab === 'bets'
                      ? '/auctions/$auctionUuid/bets'
                      : '/auctions/$auctionUuid',
                  params: { auctionUuid },
                });
              }}
            >
              <Tabs.List>
                <Tabs.Tab value="info">Информация</Tabs.Tab>
                <Tabs.Tab value="bets">Ставки</Tabs.Tab>
              </Tabs.List>
            </Tabs>

            <Outlet />
          </>
        )}
      </Stack>
    </PageContainer>
  );
}
