import { describe, expect, it } from 'vitest';
import type { AuctionListItem } from '@/shared/api/contracts';
import { mapAuctionListItem, resolvePrimaryAction } from './auction.mapper';

const baseItem: AuctionListItem = {
  uuid: 'auc-1',
  cargo_num: 'З-26-08001',
  auc_type: 'Down',
  status: 'Active',
  trading: { user_status: 'Leading', has_my_bet: true, can_set_bet: true },
  route: {
    load_city: 'Москва',
    load_city_id: 1,
    unload_city: 'Казань',
    unload_city_id: 3,
    distance_km: 900,
    load_date: '2026-08-01T09:00:00.000Z',
    unload_date: '2026-08-03T09:00:00.000Z',
    points_count: 2,
  },
  cargo: { name: 'Металлопрокат', weight_tn: 20, volume_m3: 82, body_types: ['Tent'] },
  price: { current: 120000, per_km: 133, bet_step: 1000, currency: 'RUB', with_vat: true },
  hide_bets_history: false,
  ends_at: null,
};

describe('resolvePrimaryAction', () => {
  const make = (
    can_set_bet: boolean,
    has_my_bet: boolean,
    hide_bets_history: boolean,
  ) => ({ trading: { can_set_bet, has_my_bet }, hide_bets_history });

  it('можно ставить, ставки нет -> «Сделать ставку»', () => {
    expect(resolvePrimaryAction(make(true, false, false)).type).toBe('place-bet');
  });

  it('можно ставить, ставка есть -> «Изменить ставку»', () => {
    expect(resolvePrimaryAction(make(true, true, false)).type).toBe('change-bet');
  });

  it('ставить нельзя, история открыта -> «Смотреть ставки»', () => {
    expect(resolvePrimaryAction(make(false, false, false)).type).toBe('view-bets');
    expect(resolvePrimaryAction(make(false, true, false)).type).toBe('view-bets');
  });

  it('ставить нельзя и история скрыта -> disabled', () => {
    expect(resolvePrimaryAction(make(false, false, true)).type).toBe('disabled');
  });
});

describe('mapAuctionListItem', () => {
  it('форматирует маршрут, цены и параметры груза', () => {
    const vm = mapAuctionListItem(baseItem);
    expect(vm.routeText).toBe('Москва → Казань');
    // toLocaleString('ru-RU') использует неразрывный пробел как разделитель тысяч
    expect(vm.priceText.replace(/[\u00A0\u202F]/g, ' ')).toBe('120 000 ₽');
    expect(vm.vatText).toBe('с НДС');
    expect(vm.cargoParamsText).toContain('20 т');
    expect(vm.cargoParamsText).toContain('82 м³');
    expect(vm.cargoParamsText).toContain('Тент');
    expect(vm.hasMyBet).toBe(true);
    expect(vm.primaryAction.type).toBe('change-bet');
  });

  it('скрытая цена -> «Цена скрыта», per km отсутствует', () => {
    const vm = mapAuctionListItem({
      ...baseItem,
      price: { ...baseItem.price, current: null, per_km: null },
    });
    expect(vm.priceText).toBe('Цена скрыта');
    expect(vm.perKmText).toBeNull();
  });
});
