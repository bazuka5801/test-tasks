import { Badge } from '@mantine/core';
import type { UserTradingStatus } from '@/shared/api/contracts';
import { TRADING_STATUS_COLORS, TRADING_STATUS_LABELS } from '../model/auction.labels';

export function TradingStatusBadge({ status }: { status: UserTradingStatus }) {
  if (status === 'NotParticipating') return null;
  return (
    <Badge color={TRADING_STATUS_COLORS[status]} variant="filled">
      {TRADING_STATUS_LABELS[status]}
    </Badge>
  );
}
