import { Alert, Button, Center, Loader, Modal, Stack } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { auctionDetailQuery } from '@/entities/auction/api/auction.queries';
import { PlaceBetForm } from './place-bet-form.component';

interface PlaceBetModalProps {
  auctionUuid: string;
}

/**
 * Модалка ставки, привязанная к роуту /auctions/$auctionUuid/place-bet —
 * открывается по прямой ссылке. Закрытие = навигация на detail.
 */
export function PlaceBetModal({ auctionUuid }: PlaceBetModalProps) {
  const navigate = useNavigate();
  const { data: detail, isPending } = useQuery(auctionDetailQuery(auctionUuid));

  const close = () => {
    void navigate({ to: '/auctions/$auctionUuid', params: { auctionUuid } });
  };

  return (
    <Modal opened onClose={close} title="Ставка по аукциону" centered>
      {isPending && (
        <Center py="lg">
          <Loader />
        </Center>
      )}

      {detail && !detail.trading.can_set_bet && (
        <Stack gap="sm">
          <Alert color="red" variant="light" title="Ставка недоступна">
            {detail.trading.cant_set_bet_reason ??
              'Установка ставки по этому аукциону невозможна'}
          </Alert>
          <Button variant="light" onClick={close}>
            Вернуться к аукциону
          </Button>
        </Stack>
      )}

      {detail && detail.trading.can_set_bet && (
        <PlaceBetForm detail={detail} onSuccess={close} />
      )}
    </Modal>
  );
}
