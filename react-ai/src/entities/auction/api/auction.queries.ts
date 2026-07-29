import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  AuctionDetailSchema,
  AuctionsListResponseSchema,
  type AuctionsListRequest,
} from '@/shared/api/contracts';
import { apiRequest } from '@/shared/api/http-client';

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (request: AuctionsListRequest) => [...auctionKeys.lists(), request] as const,
  detail: (uuid: string) => [...auctionKeys.all, 'detail', uuid] as const,
  /** Префикс detail(uuid) покрывает и bets — одна инвалидация detail затрагивает оба. */
  bets: (uuid: string) => [...auctionKeys.detail(uuid), 'bets'] as const,
};

export const auctionListQuery = (request: AuctionsListRequest) =>
  queryOptions({
    queryKey: auctionKeys.list(request),
    queryFn: () =>
      apiRequest('/auctions/list', {
        method: 'POST',
        body: request,
        schema: AuctionsListResponseSchema,
      }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const auctionDetailQuery = (uuid: string) =>
  queryOptions({
    queryKey: auctionKeys.detail(uuid),
    queryFn: () =>
      apiRequest(`/auctions/${uuid}`, { schema: AuctionDetailSchema }),
    staleTime: 15_000,
  });
