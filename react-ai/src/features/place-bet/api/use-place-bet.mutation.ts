import { notifications } from '@mantine/notifications';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { auctionKeys } from '@/entities/auction/api/auction.queries';
import { CreateBetResponseSchema, type CreateBetRequest } from '@/shared/api/contracts';
import { apiRequest } from '@/shared/api/http-client';

/**
 * Мутация POST /auctions/{uuid}/bets.
 * После успеха инвалидируются list- и detail-запросы; ключ detail(uuid)
 * является префиксом bets(uuid), поэтому история ставок обновится тоже.
 */
export function usePlaceBet(auctionUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateBetRequest) =>
      apiRequest(`/auctions/${auctionUuid}/bets`, {
        method: 'POST',
        body,
        schema: CreateBetResponseSchema,
      }),
    onSuccess: () => {
      notifications.show({
        color: 'green',
        title: 'Ставка принята',
        message: 'Цена и статус торгов обновлены',
      });
      void queryClient.invalidateQueries({ queryKey: auctionKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: auctionKeys.detail(auctionUuid) });
    },
  });
}
