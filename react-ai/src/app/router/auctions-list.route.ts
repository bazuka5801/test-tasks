import { createRoute, redirect } from '@tanstack/react-router';
import { auctionListQuery } from '@/entities/auction/api/auction.queries';
import { auctionsSearchSchema } from '@/entities/auction/model/auctions-search.schema';
import { buildListRequest } from '@/entities/auction/model/build-list-request';
import { AuctionsListPage } from '@/pages/auctions-list/ui/auctions-list-page.component';
import { rootRoute } from './root.route';

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/auctions' });
  },
});

export const auctionsListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions',
  // Zod-валидация search params с безопасными по-полевыми fallback'ами
  validateSearch: auctionsSearchSchema,
  loaderDeps: ({ search }) => search,
  // Prefetch без await: страница рендерится сразу со skeleton'ом,
  // а intent-preload (hover по ссылке) греет кэш заранее
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(auctionListQuery(buildListRequest(deps)));
  },
  component: AuctionsListPage,
});
