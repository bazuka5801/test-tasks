import { Button, Center, Stack, Text, Title } from '@mantine/core';
import { Link } from '@tanstack/react-router';
import { PageContainer } from '@/shared/ui/page-container.component';

export function NotFoundPage() {
  return (
    <PageContainer>
      <Center py="xl">
        <Stack align="center" gap="sm">
          <Title order={1}>404</Title>
          <Text c="dimmed">Такой страницы нет</Text>
          <Button component={Link} to="/auctions" variant="light">
            К списку аукционов
          </Button>
        </Stack>
      </Center>
    </PageContainer>
  );
}
