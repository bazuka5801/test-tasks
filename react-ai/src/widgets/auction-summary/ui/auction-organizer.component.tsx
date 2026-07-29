import { Card, Stack, Text, Title } from '@mantine/core';
import type { AuctionDetail } from '@/shared/api/contracts';

/** Организатор и его контакты (если не скрыты). */
export function AuctionOrganizer({ detail }: { detail: AuctionDetail }) {
  const { organizer } = detail;

  return (
    <Card withBorder radius="md" padding="md">
      <Title order={4} mb="sm">
        Организатор
      </Title>
      <Stack gap={4}>
        <Text fw={600}>{organizer.name}</Text>
        <Text size="sm" c="dimmed">
          ИНН {organizer.inn}
        </Text>
        {organizer.contact ? (
          <>
            <Text size="sm">{organizer.contact.name}</Text>
            <Text size="sm">{organizer.contact.phone}</Text>
            <Text size="sm" c="blue.7">
              {organizer.contact.email}
            </Text>
          </>
        ) : (
          <Text size="sm" c="dimmed" fs="italic">
            Контакты скрыты организатором
          </Text>
        )}
      </Stack>
    </Card>
  );
}
