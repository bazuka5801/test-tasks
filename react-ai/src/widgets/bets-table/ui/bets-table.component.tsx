import { Badge, Group, Table, Text, Tooltip } from '@mantine/core';
import { useMemo } from 'react';
import { mapBet } from '@/entities/bet/model/bet.mapper';
import type { BetsResponse } from '@/shared/api/contracts';

/** Таблица ставок: рейтинг, перевозчик, цены с/без НДС, статусы. */
export function BetsTable({ bets }: { bets: BetsResponse }) {
  const rows = useMemo(() => bets.items.map(mapBet), [bets.items]);

  return (
    <>
      <Group gap="xs" mb="sm">
        <Text size="sm" c="dimmed">
          Участников:
        </Text>
        <Text size="sm" fw={600}>
          {bets.participants_count}
        </Text>
      </Group>

      <Table.ScrollContainer minWidth={640}>
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={60}>Место</Table.Th>
              <Table.Th>Перевозчик</Table.Th>
              <Table.Th>Цена без НДС</Table.Th>
              <Table.Th>Цена с НДС</Table.Th>
              <Table.Th>Время</Table.Th>
              <Table.Th>Статус</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => (
              <Table.Tr key={row.uuid} opacity={row.isCanceled ? 0.55 : 1}>
                <Table.Td>
                  <Text fw={row.ratingPlaceText === '1' ? 700 : 400}>
                    {row.ratingPlaceText}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <Text
                      size="sm"
                      fw={row.isMe ? 700 : 400}
                      td={row.isCanceled ? 'line-through' : undefined}
                    >
                      {row.carrierName}
                    </Text>
                    {row.isMe && (
                      <Badge size="xs" variant="filled">
                        Вы
                      </Badge>
                    )}
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" td={row.isCanceled ? 'line-through' : undefined}>
                    {row.priceText}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" td={row.isCanceled ? 'line-through' : undefined}>
                    {row.priceWithVatText}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {row.createdAtText}
                  </Text>
                </Table.Td>
                <Table.Td>
                  {row.isWinner && (
                    <Badge color="teal" variant="filled">
                      Победитель
                    </Badge>
                  )}
                  {row.isCanceled &&
                    (row.cancelReason ? (
                      <Tooltip label={row.cancelReason} multiline maw={280}>
                        <Badge color="red" variant="light" style={{ cursor: 'help' }}>
                          Отменена
                        </Badge>
                      </Tooltip>
                    ) : (
                      <Badge color="red" variant="light">
                        Отменена
                      </Badge>
                    ))}
                  {row.isCanceled && row.cancelReason && (
                    <Text size="xs" c="dimmed" mt={2}>
                      {row.cancelReason}
                    </Text>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </>
  );
}
