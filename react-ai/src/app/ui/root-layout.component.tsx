import { Anchor, Badge, Box, Container, Group } from '@mantine/core';
import { Link, Outlet } from '@tanstack/react-router';

export function RootLayout() {
  return (
    <Box mih="100vh" bg="var(--mantine-color-gray-1)">
      <Box
        component="header"
        bg="white"
        style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}
      >
        <Container size="lg" py="sm">
          <Group justify="space-between">
            <Anchor component={Link} to="/auctions" fw={700} fz="lg" underline="never">
              🚛 Грузовые аукционы
            </Anchor>
            <Badge variant="light" color="gray">
              демо · MSW
            </Badge>
          </Group>
        </Container>
      </Box>
      <Outlet />
    </Box>
  );
}
