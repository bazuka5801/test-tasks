import { Card, Group, Text, Title } from '@mantine/core';
import { PAYMENT_TYPE_LABELS } from '@/entities/auction/model/auction.labels';
import type { AuctionDetail } from '@/shared/api/contracts';

/** Условия оплаты. */
export function AuctionPayment({ detail }: { detail: AuctionDetail }) {
  const { payment } = detail;

  return (
    <Card withBorder radius="md" padding="md">
      <Title order={4} mb="sm">
        Условия оплаты
      </Title>
      <Group gap="xs" mb={4}>
        <Text size="sm" c="dimmed" miw={120}>
          Форма оплаты:
        </Text>
        <Text size="sm" fw={600}>
          {PAYMENT_TYPE_LABELS[payment.type]}
        </Text>
      </Group>
      <Group gap="xs" mb={4}>
        <Text size="sm" c="dimmed" miw={120}>
          Отсрочка:
        </Text>
        <Text size="sm">{payment.terms_days} дн.</Text>
      </Group>
      <Text size="sm" c="dimmed">
        {payment.description}
      </Text>
    </Card>
  );
}
