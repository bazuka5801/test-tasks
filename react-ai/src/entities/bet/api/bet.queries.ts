import { queryOptions } from '@tanstack/react-query';
import { auctionKeys } from '@/entities/auction/api/auction.queries';
import { BetsResponseSchema } from '@/shared/api/contracts';
import { apiRequest } from '@/shared/api/http-client';

export const auctionBetsQuery = (uuid: string) =>
  queryOptions({
    queryKey: auctionKeys.bets(uuid),
    queryFn: () =>
      apiRequest(`/auctions/${uuid}/bets`, { schema: BetsResponseSchema }),
    staleTime: 15_000,
  });
