import { Card, Group, Skeleton, Stack } from '@mantine/core';

export function AuctionCardSkeleton() {
  return (
    <Card withBorder radius="md" padding="md">
      <Group justify="space-between" align="flex-start">
        <Stack gap="xs" style={{ flex: 1 }}>
          <Skeleton height={18} width="45%" />
          <Skeleton height={24} width="60%" />
          <Skeleton height={14} width="70%" />
          <Skeleton height={14} width="50%" />
        </Stack>
        <Stack gap="xs" align="flex-end" w={180}>
          <Skeleton height={26} width={140} />
          <Skeleton height={12} width={160} />
          <Skeleton height={32} width={150} />
        </Stack>
      </Group>
    </Card>
  );
}
