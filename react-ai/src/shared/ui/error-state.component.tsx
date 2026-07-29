import { Button, Center, Stack, Text, Title } from '@mantine/core';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Не удалось загрузить данные',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <Center py="xl">
      <Stack align="center" gap="xs" maw={420}>
        <Text fz={40} aria-hidden>
          ⚠️
        </Text>
        <Title order={4} ta="center">
          {title}
        </Title>
        {message && (
          <Text c="dimmed" ta="center" size="sm">
            {message}
          </Text>
        )}
        {onRetry && (
          <Button variant="light" color="red" onClick={onRetry} mt="xs">
            Повторить
          </Button>
        )}
      </Stack>
    </Center>
  );
}
