import { Button, Center, Stack, Text, Title } from '@mantine/core';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Center py="xl">
      <Stack align="center" gap="xs" maw={420}>
        <Text fz={40} aria-hidden>
          📭
        </Text>
        <Title order={4} ta="center">
          {title}
        </Title>
        {description && (
          <Text c="dimmed" ta="center" size="sm">
            {description}
          </Text>
        )}
        {actionLabel && onAction && (
          <Button variant="light" onClick={onAction} mt="xs">
            {actionLabel}
          </Button>
        )}
      </Stack>
    </Center>
  );
}
