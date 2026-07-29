import { Alert, Button, Card, Divider, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { Link } from '@tanstack/react-router';
import { TradingStatusBadge } from '@/entities/auction/ui/trading-status-badge.component';
import type { AuctionDetail } from '@/shared/api/contracts';
import { formatDateTime } from '@/shared/lib/dates';
import { formatRub, formatRubPerKm } from '@/shared/lib/money';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Group justify="space-between" gap="xs">
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text size="sm" fw={500}>
        {value}
      </Text>
    </Group>
  );
}

/** Параметры торгов: цены, лимиты, состояние своей ставки, CTA. */
export function AuctionTradingPanel({ detail }: { detail: AuctionDetail }) {
  const { trading, price, restrictions } = detail;

  return (
    <Card withBorder radius="md" padding="md">
      <Group justify="space-between" mb="xs">
        <Title order={4}>Торги</Title>
        <TradingStatusBadge status={trading.user_status} />
      </Group>

      {restrictions.no_view_cargo_price ? (
        <Alert color="yellow" variant="light" mb="sm">
          Цена груза скрыта организатором
        </Alert>
      ) : (
        <Text fw={700} fz={28} mb={4}>
          {price.current !== null ? formatRub(price.current) : '—'}
        </Text>
      )}

      <Text size="xs" c="dimmed" mb="sm">
        {price.with_vat ? 'с НДС' : 'без НДС'}
        {price.per_km !== null ? ` · ${formatRubPerKm(price.per_km)}` : ''}
      </Text>

      <Stack gap={6}>
        {trading.available_price !== null && (
          <Row label="Доступная цена" value={formatRub(trading.available_price)} />
        )}
        <Row label="Шаг ставки" value={formatRub(trading.bet_step)} />
        {trading.price_min !== null && (
          <Row label="Мин. цена" value={formatRub(trading.price_min)} />
        )}
        {trading.price_max !== null && (
          <Row label="Макс. цена" value={formatRub(trading.price_max)} />
        )}
        <Row label="Начало торгов" value={formatDateTime(trading.starts_at)} />
        {trading.ends_at && <Row label="Окончание" value={formatDateTime(trading.ends_at)} />}
      </Stack>

      <Divider my="sm" />

      {trading.my_bet ? (
        <Alert color="green" variant="light" mb="sm">
          Ваша ставка: <b>{formatRub(trading.my_bet.price)}</b>
          <Text size="xs" c="dimmed">
            {formatDateTime(trading.my_bet.created_at)}
          </Text>
        </Alert>
      ) : (
        <Text size="sm" c="dimmed" mb="sm">
          Вы ещё не делали ставку
        </Text>
      )}

      {trading.can_set_bet ? (
        <Button
          fullWidth
          renderRoot={(props) => (
            <Link
              to="/auctions/$auctionUuid/place-bet"
              params={{ auctionUuid: detail.uuid }}
              {...props}
            />
          )}
        >
          {trading.has_my_bet ? 'Изменить ставку' : 'Сделать ставку'}
        </Button>
      ) : (
        <Tooltip label={trading.cant_set_bet_reason ?? 'Ставка недоступна'}>
          <Button fullWidth disabled>
            Ставка недоступна
          </Button>
        </Tooltip>
      )}

      {!trading.can_set_bet && trading.cant_set_bet_reason && (
        <Text size="xs" c="dimmed" ta="center" mt={6}>
          {trading.cant_set_bet_reason}
        </Text>
      )}
    </Card>
  );
}
