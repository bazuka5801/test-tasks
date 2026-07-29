import { Badge, Card, Group, Stack, Text, Title } from '@mantine/core';
import { BODY_TYPE_LABELS } from '@/entities/auction/model/auction.labels';
import type { AuctionDetail } from '@/shared/api/contracts';

/** Груз и требования к транспортному средству. */
export function AuctionCargo({ detail }: { detail: AuctionDetail }) {
  const { cargo, vehicle_requirements: vehicle } = detail;

  return (
    <Card withBorder radius="md" padding="md">
      <Title order={4} mb="sm">
        Груз и требования к ТС
      </Title>
      <Stack gap="xs">
        <Group gap="xs">
          <Text fw={600}>{cargo.name}</Text>
          <Text c="dimmed">
            {cargo.weight_tn} т · {cargo.volume_m3} м³
          </Text>
        </Group>
        <Group gap="xs">
          <Text size="sm" c="dimmed" miw={120}>
            Тип кузова:
          </Text>
          {vehicle.body_types.map((body) => (
            <Badge key={body} variant="outline" color="gray">
              {BODY_TYPE_LABELS[body]}
            </Badge>
          ))}
        </Group>
        <Group gap="xs">
          <Text size="sm" c="dimmed" miw={120}>
            Загрузка:
          </Text>
          <Text size="sm">{vehicle.load_types.join(', ')}</Text>
        </Group>
        {vehicle.temperature && (
          <Group gap="xs">
            <Text size="sm" c="dimmed" miw={120}>
              Температура:
            </Text>
            <Text size="sm">{vehicle.temperature}</Text>
          </Group>
        )}
      </Stack>
    </Card>
  );
}
