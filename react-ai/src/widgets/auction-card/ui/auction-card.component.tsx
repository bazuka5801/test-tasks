import { Badge, Button, Card, Group, Stack, Text, Tooltip } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { mapAuctionListItem } from '@/entities/auction/model/auction.mapper';
import { useViewedAuctionsStore } from '@/entities/auction/model/viewed-auctions.store';
import { AuctionStatusBadge } from '@/entities/auction/ui/auction-status-badge.component';
import { AuctionTypeBadge } from '@/entities/auction/ui/auction-type-badge.component';
import { TradingStatusBadge } from '@/entities/auction/ui/trading-status-badge.component';
import { auctionBetsQuery } from '@/entities/bet/api/bet.queries';
import type { AuctionListItem } from '@/shared/api/contracts';
import classes from './auction-card.module.css';

interface AuctionCardProps {
  item: AuctionListItem;
}

export function AuctionCard({ item }: AuctionCardProps) {
  const vm = useMemo(() => mapAuctionListItem(item), [item]);
  const queryClient = useQueryClient();
  const isViewed = useViewedAuctionsStore((s) => s.viewed.has(vm.uuid));

  // Дополнение к intent-preload роутера: греем и detail, и список ставок
  const prefetch = () => {
    void queryClient.prefetchQuery(auctionDetailQuery(vm.uuid));
    if (!vm.hideBetsHistory) {
      void queryClient.prefetchQuery(auctionBetsQuery(vm.uuid));
    }
  };

  const action = vm.primaryAction;

  return (
    <Card
      withBorder
      radius="md"
      padding="md"
      onMouseEnter={prefetch}
      onFocusCapture={prefetch}
      bg={isViewed ? 'var(--mantine-color-gray-0)' : undefined}
    >
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
        <Stack gap={6} style={{ flex: '1 1 320px', minWidth: 0 }}>
          <Group gap="xs" wrap="wrap">
            <Text fw={700}>{vm.cargoNum}</Text>
            <AuctionTypeBadge type={vm.aucType} />
            <AuctionStatusBadge status={vm.status} />
            <TradingStatusBadge status={vm.tradingStatus} />
          </Group>

          <Link
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: vm.uuid }}
            preload="intent"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Text fw={600} fz="lg" c="blue.7">
              {vm.routeText}
            </Text>
          </Link>

          <Text size="sm" c="dimmed">
            Погрузка {vm.loadDateText} · Выгрузка {vm.unloadDateText} · {vm.distanceText}
          </Text>

          <Text size="sm">
            {vm.cargoName}
            <Text span c="dimmed">
              {' '}
              · {vm.cargoParamsText}
            </Text>
          </Text>
        </Stack>

        <div className={classes.actions}>
          <Text fw={700} fz="xl" className={classes.priceText}>
            {vm.priceText}
          </Text>
          <Text size="xs" c="dimmed" className={classes.metaText}>
            {vm.vatText}
            {vm.perKmText ? ` · ${vm.perKmText}` : ''} · {vm.stepText}
          </Text>
          {vm.hasMyBet && (
            <Badge variant="dot" color="green" className={classes.myBetBadge}>
              Моя ставка есть
            </Badge>
          )}

          {action.type === 'disabled' ? (
            <Tooltip label="Торги по этому аукциону недоступны">
              <Button size="sm" disabled>
                {action.label}
              </Button>
            </Tooltip>
          ) : action.type === 'view-bets' ? (
            <Button
              size="sm"
              variant="light"
              renderRoot={(props) => (
                <Link
                  to="/auctions/$auctionUuid/bets"
                  params={{ auctionUuid: vm.uuid }}
                  preload="intent"
                  {...props}
                />
              )}
            >
              {action.label}
            </Button>
          ) : (
            <Button
              size="sm"
              renderRoot={(props) => (
                <Link
                  to="/auctions/$auctionUuid/place-bet"
                  params={{ auctionUuid: vm.uuid }}
                  preload="intent"
                  {...props}
                />
              )}
            >
              {action.label}
            </Button>
          )}
        </div>
      </Group>
    </Card>
  );
}
