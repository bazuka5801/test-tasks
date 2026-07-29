import { Badge } from '@mantine/core';
import type { AuctionStatus } from '@/shared/api/contracts';
import { AUCTION_STATUS_COLORS, AUCTION_STATUS_LABELS } from '../model/auction.labels';

export function AuctionStatusBadge({ status }: { status: AuctionStatus }) {
  return (
    <Badge color={AUCTION_STATUS_COLORS[status]} variant="light">
      {AUCTION_STATUS_LABELS[status]}
    </Badge>
  );
}
