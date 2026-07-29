import type { AuctionListItem } from '@/shared/api/contracts';
import { formatDate } from '@/shared/lib/dates';
import { formatRub, formatRubPerKm } from '@/shared/lib/money';
import { BODY_TYPE_LABELS } from './auction.labels';

export type PrimaryActionType = 'place-bet' | 'change-bet' | 'view-bets' | 'disabled';

export interface PrimaryAction {
  type: PrimaryActionType;
  label: string;
}

/**
 * Primary action карточки аукциона:
 * можно ставить и ставки нет -> «Сделать ставку»;
 * можно ставить и ставка есть -> «Изменить ставку»;
 * ставить нельзя, но история открыта -> «Смотреть ставки»;
 * иначе -> disabled.
 */
export function resolvePrimaryAction(item: {
  trading: { can_set_bet: boolean; has_my_bet: boolean };
  hide_bets_history: boolean;
}): PrimaryAction {
  const { can_set_bet, has_my_bet } = item.trading;
  if (can_set_bet && !has_my_bet) return { type: 'place-bet', label: 'Сделать ставку' };
  if (can_set_bet && has_my_bet) return { type: 'change-bet', label: 'Изменить ставку' };
  if (!item.hide_bets_history) return { type: 'view-bets', label: 'Смотреть ставки' };
  return { type: 'disabled', label: 'Торги недоступны' };
}

export interface AuctionCardVm {
  uuid: string;
  cargoNum: string;
  aucType: AuctionListItem['auc_type'];
  status: AuctionListItem['status'];
  tradingStatus: AuctionListItem['trading']['user_status'];
  hasMyBet: boolean;
  routeText: string;
  distanceText: string;
  loadDateText: string;
  unloadDateText: string;
  cargoName: string;
  cargoParamsText: string;
  priceText: string;
  vatText: string;
  perKmText: string | null;
  stepText: string;
  hideBetsHistory: boolean;
  primaryAction: PrimaryAction;
}

export function mapAuctionListItem(dto: AuctionListItem): AuctionCardVm {
  return {
    uuid: dto.uuid,
    cargoNum: dto.cargo_num,
    aucType: dto.auc_type,
    status: dto.status,
    tradingStatus: dto.trading.user_status,
    hasMyBet: dto.trading.has_my_bet,
    routeText: `${dto.route.load_city} → ${dto.route.unload_city}`,
    distanceText: `${dto.route.distance_km.toLocaleString('ru-RU')} км`,
    loadDateText: formatDate(dto.route.load_date),
    unloadDateText: formatDate(dto.route.unload_date),
    cargoName: dto.cargo.name,
    cargoParamsText: [
      `${dto.cargo.weight_tn} т`,
      `${dto.cargo.volume_m3} м³`,
      dto.cargo.body_types.map((b) => BODY_TYPE_LABELS[b]).join(', '),
    ].join(' · '),
    priceText: dto.price.current !== null ? formatRub(dto.price.current) : 'Цена скрыта',
    vatText: dto.price.with_vat ? 'с НДС' : 'без НДС',
    perKmText: dto.price.per_km !== null ? formatRubPerKm(dto.price.per_km) : null,
    stepText: `шаг ${formatRub(dto.price.bet_step)}`,
    hideBetsHistory: dto.hide_bets_history,
    primaryAction: resolvePrimaryAction(dto),
  };
}
