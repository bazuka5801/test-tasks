import { Alert, Badge, Card, Group, Stack, Text, Title } from '@mantine/core';
import type { AuctionDetail } from '@/shared/api/contracts';
import { formatDate, formatDateTime } from '@/shared/lib/dates';

/** Маршрут со всеми точками погрузки/выгрузки. */
export function AuctionRoute({ detail }: { detail: AuctionDetail }) {
  const hideContacts = detail.restrictions.hide_points_address_and_contacts;

  return (
    <Card withBorder radius="md" padding="md">
      <Group justify="space-between" mb="sm">
        <Title order={4}>Маршрут</Title>
        <Text c="dimmed" size="sm">
          {detail.distance_km.toLocaleString('ru-RU')} км · точек: {detail.points.length}
        </Text>
      </Group>

      {hideContacts && (
        <Alert color="yellow" variant="light" mb="sm">
          Адреса точек и контакты скрыты организатором до подтверждения участия
        </Alert>
      )}

      <Stack gap="sm">
        {detail.points.map((point, index) => (
          <Group key={point.uuid} align="flex-start" wrap="nowrap" gap="sm">
            <Badge
              color={point.type === 'load' ? 'blue' : 'green'}
              variant="light"
              miw={92}
            >
              {point.type === 'load' ? 'Погрузка' : 'Выгрузка'}
            </Badge>
            <Stack gap={2} style={{ minWidth: 0 }}>
              <Text fw={600}>
                {index + 1}. {point.city_name}
              </Text>
              <Text size="sm" c="dimmed">
                {point.address ?? 'Адрес скрыт'}
              </Text>
              <Text size="sm">
                {point.date_to
                  ? `${formatDateTime(point.date_from)} — ${formatDateTime(point.date_to)}`
                  : formatDate(point.date_from)}
              </Text>
              <Text size="sm" c="dimmed">
                {point.contact_name && point.contact_phone
                  ? `${point.contact_name}, ${point.contact_phone}`
                  : 'Контакты скрыты'}
              </Text>
            </Stack>
          </Group>
        ))}
      </Stack>
    </Card>
  );
}
