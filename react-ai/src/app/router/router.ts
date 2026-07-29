import { createRouter } from '@tanstack/react-router';
import { queryClient } from '@/app/providers/query-client';
import {
  auctionBetsRoute,
  auctionDetailRoute,
  auctionInfoRoute,
  auctionPlaceBetRoute,
} from './auction-detail.route';
import { auctionsListRoute, indexRoute } from './auctions-list.route';
import { rootRoute } from './root.route';

const routeTree = rootRoute.addChildren([
  indexRoute,
  auctionsListRoute,
  auctionDetailRoute.addChildren([auctionInfoRoute, auctionBetsRoute, auctionPlaceBetRoute]),
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  // Свежестью данных управляет TanStack Query, роутер не кэширует сам
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
