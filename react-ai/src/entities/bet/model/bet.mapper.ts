import type { Bet } from '@/shared/api/contracts';
import { formatDateTime } from '@/shared/lib/dates';
import { formatRub } from '@/shared/lib/money';

export interface BetRowVm {
  uuid: string;
  ratingPlaceText: string;
  carrierName: string;
  isMe: boolean;
  priceText: string;
  priceWithVatText: string;
  createdAtText: string;
  isWinner: boolean;
  isCanceled: boolean;
  cancelReason: string | null;
}

export function mapBet(dto: Bet): BetRowVm {
  return {
    uuid: dto.uuid,
    ratingPlaceText: dto.rating_place !== null ? String(dto.rating_place) : '—',
    carrierName: dto.carrier.name,
    isMe: dto.carrier.is_me,
    priceText: formatRub(dto.price),
    priceWithVatText: formatRub(dto.price_with_vat),
    createdAtText: formatDateTime(dto.created_at),
    isWinner: dto.is_winner,
    isCanceled: dto.is_canceled,
    cancelReason: dto.cancel_reason,
  };
}
