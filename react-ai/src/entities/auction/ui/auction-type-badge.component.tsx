import { Badge } from '@mantine/core';
import type { AuctionType } from '@/shared/api/contracts';
import { AUCTION_TYPE_COLORS, AUCTION_TYPE_LABELS } from '../model/auction.labels';

export function AuctionTypeBadge({ type }: { type: AuctionType }) {
  return (
    <Badge color={AUCTION_TYPE_COLORS[type]} variant="outline">
      {AUCTION_TYPE_LABELS[type]}
    </Badge>
  );
}
