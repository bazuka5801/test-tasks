import { Grid, Stack } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { AuctionCargo } from '@/widgets/auction-summary/ui/auction-cargo.component';
import { AuctionOrganizer } from '@/widgets/auction-summary/ui/auction-organizer.component';
import { AuctionPayment } from '@/widgets/auction-summary/ui/auction-payment.component';
import { AuctionRoute } from '@/widgets/auction-summary/ui/auction-route.component';
import { AuctionTradingPanel } from '@/widgets/auction-summary/ui/auction-trading-panel.component';

const routeApi = getRouteApi('/auctions/$auctionUuid');

/** Содержимое таба «Информация». Данные берутся из кэша detail-запроса. */
export function AuctionInfoTab() {
  const { auctionUuid } = routeApi.useParams();
  const { data: detail } = useQuery(auctionDetailQuery(auctionUuid));

  if (!detail) return null; // загрузку и ошибки обрабатывает layout страницы

  return (
    <Grid gutter="md">
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Stack gap="md">
          <AuctionRoute detail={detail} />
          <AuctionCargo detail={detail} />
          <AuctionPayment detail={detail} />
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Stack gap="md">
          <AuctionTradingPanel detail={detail} />
          <AuctionOrganizer detail={detail} />
        </Stack>
      </Grid.Col>
    </Grid>
  );
}
