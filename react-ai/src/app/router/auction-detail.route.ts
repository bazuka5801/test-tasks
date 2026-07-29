import { createRoute } from '@tanstack/react-router';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { AuctionBetsTab } from '@/pages/auction-bets/ui/auction-bets-tab.component';
import { AuctionDetailPage } from '@/pages/auction-detail/ui/auction-detail-page.component';
import { AuctionInfoTab } from '@/pages/auction-detail/ui/auction-info-tab.component';
import { AuctionPlaceBetView } from '@/pages/auction-detail/ui/auction-place-bet-view.component';
import { rootRoute } from './root.route';

export const auctionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions/$auctionUuid',
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(auctionDetailQuery(params.auctionUuid));
  },
  component: AuctionDetailPage,
});

export const auctionInfoRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: '/',
  component: AuctionInfoTab,
});

export const auctionBetsRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: 'bets',
  component: AuctionBetsTab,
});

/** Режим установки ставки открывается по собственной ссылке */
export const auctionPlaceBetRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: 'place-bet',
  component: AuctionPlaceBetView,
});
