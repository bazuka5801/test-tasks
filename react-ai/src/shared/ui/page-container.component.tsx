import { Container } from '@mantine/core';
import type { ReactNode } from 'react';

export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <Container size="lg" py="md" w="100%">
      {children}
    </Container>
  );
}
