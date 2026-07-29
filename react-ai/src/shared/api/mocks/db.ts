import type {
  AuctionDetail,
  AuctionListItem,
  AuctionsListRequest,
  AuctionsListResponse,
  Bet,
  BetsResponse,
  CreateBetRequest,
  CreateBetResponse,
  UserTradingStatus,
  ValidationError,
} from '@/shared/api/contracts';
import { nextAvailablePrice, validateBetPrice, type BetRules } from '@/shared/lib/bet-rules';
import { SCENARIO_UUIDS } from './scenarios';
import { seedRecords, type AuctionRecord, type BetRecord } from './seed';

const VAT_RATE = 1.2;

export type PlaceBetResult =
  | { status: 201; body: CreateBetResponse }
  | { status: 404 | 403; body: { message: string } }
  | { status: 422; body: ValidationError };

function betRules(record: AuctionRecord): BetRules {
  return {
    auc_type: record.auc_type,
    current: record.current_price,
    bet_step: record.bet_step,
    price_min: record.price_min,
    price_max: record.price_max,
  };
}

/** Компаратор «лучшей» ставки: Up — выше лучше, остальные — ниже лучше. */
function betComparator(record: AuctionRecord) {
  const dir = record.auc_type === 'Up' ? -1 : 1;
  return (a: BetRecord, b: BetRecord) => dir * (a.price - b.price);
}

function canSetBet(record: AuctionRecord): { allowed: boolean; reason: string | null } {
  if (record.status !== 'Active') {
    return { allowed: false, reason: 'Торги по аукциону не активны' };
  }
  if (record.bet_disabled_reason) {
    return { allowed: false, reason: record.bet_disabled_reason };
  }
  return { allowed: true, reason: null };
}

/**
 * Пересчёт производного состояния записи после любой мутации:
 * рейтинг ставок, текущая цена, статус пользователя, НДС.
 */
function recompute(record: AuctionRecord): void {
  const active = record.bets.filter((b) => !b.is_canceled).sort(betComparator(record));
  active.forEach((bet, i) => {
    bet.rating_place = i + 1;
    bet.is_winner = record.status === 'Completed' && i === 0;
  });
  record.bets
    .filter((b) => b.is_canceled)
    .forEach((bet) => {
      bet.rating_place = null;
      bet.is_winner = false;
    });
  record.bets.forEach((bet) => {
    bet.price_with_vat = Math.round(bet.price * VAT_RATE);
  });
  record.current_price = active.length > 0 ? active[0].price : record.start_price;
}

function myBet(record: AuctionRecord): BetRecord | undefined {
  return record.bets.find((b) => b.carrier.is_me && !b.is_canceled);
}

function userStatus(record: AuctionRecord): UserTradingStatus {
  const my = myBet(record);
  if (!my) return 'NotParticipating';
  const leading = my.rating_place === 1;
  if (record.status === 'Completed') return leading ? 'Winner' : 'Loser';
  if (record.status === 'Canceled') return 'Loser';
  return leading ? 'Leading' : 'Losing';
}

function toListItem(record: AuctionRecord): AuctionListItem {
  const loadPoint = record.points[0];
  const unloadPoint = record.points[record.points.length - 1];
  const hidePrice = record.restrictions.no_view_cargo_price;
  const bet = canSetBet(record);
  return {
    uuid: record.uuid,
    cargo_num: record.cargo_num,
    auc_type: record.auc_type,
    status: record.status,
    trading: {
      user_status: userStatus(record),
      has_my_bet: myBet(record) !== undefined,
      can_set_bet: bet.allowed,
    },
    route: {
      load_city: loadPoint.city_name,
      load_city_id: loadPoint.city_id,
      unload_city: unloadPoint.city_name,
      unload_city_id: unloadPoint.city_id,
      distance_km: record.distance_km,
      load_date: loadPoint.date_from,
      unload_date: unloadPoint.date_from,
      points_count: record.points.length,
    },
    cargo: record.cargo,
    price: {
      current: hidePrice ? null : record.current_price,
      per_km: hidePrice ? null : Math.round(record.current_price / record.distance_km),
      bet_step: record.bet_step,
      currency: 'RUB',
      with_vat: record.with_vat,
    },
    hide_bets_history: record.restrictions.hide_bets_history,
    ends_at: record.ends_at,
  };
}

function toDetail(record: AuctionRecord): AuctionDetail {
  const hideContacts = record.restrictions.hide_points_address_and_contacts;
  const hidePrice = record.restrictions.no_view_cargo_price;
  const my = myBet(record);
  const bet = canSetBet(record);
  return {
    uuid: record.uuid,
    cargo_num: record.cargo_num,
    auc_type: record.auc_type,
    status: record.status,
    restrictions: { ...record.restrictions },
    trading: {
      user_status: userStatus(record),
      has_my_bet: my !== undefined,
      can_set_bet: bet.allowed,
      cant_set_bet_reason: bet.reason,
      my_bet: my ? { price: my.price, created_at: my.created_at } : null,
      price_min: record.price_min,
      price_max: record.price_max,
      bet_step: record.bet_step,
      available_price: hidePrice ? null : nextAvailablePrice(betRules(record)),
      starts_at: record.starts_at,
      ends_at: record.ends_at,
    },
    organizer: {
      name: record.organizer.name,
      inn: record.organizer.inn,
      contact: hideContacts ? null : record.organizer.contact,
    },
    points: record.points.map((point) => ({
      ...point,
      address: hideContacts ? null : point.address,
      contact_name: hideContacts ? null : point.contact_name,
      contact_phone: hideContacts ? null : point.contact_phone,
    })),
    distance_km: record.distance_km,
    cargo: record.cargo,
    vehicle_requirements: record.vehicle_requirements,
    payment: record.payment,
    price: {
      current: hidePrice ? null : record.current_price,
      per_km: hidePrice ? null : Math.round(record.current_price / record.distance_km),
      bet_step: record.bet_step,
      currency: 'RUB',
      with_vat: record.with_vat,
    },
    ends_at: record.ends_at,
  };
}

function toBetsResponse(record: AuctionRecord): BetsResponse {
  const items: Bet[] = [...record.bets]
    .sort((a, b) => {
      if (a.rating_place !== null && b.rating_place !== null) return a.rating_place - b.rating_place;
      if (a.rating_place !== null) return -1;
      if (b.rating_place !== null) return 1;
      return a.created_at.localeCompare(b.created_at);
    })
    .map((bet) => ({ ...bet, carrier: { ...bet.carrier } }));
  const participants = new Set(
    record.bets.filter((b) => !b.is_canceled).map((b) => b.carrier.name),
  );
  return { items, participants_count: participants.size };
}

function validationError(field: string, message: string): PlaceBetResult {
  return { status: 422, body: { message, errors: { [field]: [message] } } };
}

export function createDb(records: AuctionRecord[] = seedRecords()) {
  const map = new Map<string, AuctionRecord>(records.map((r) => [r.uuid, r]));
  map.forEach(recompute);

  function list(request: AuctionsListRequest): AuctionsListResponse {
    const f = request.filters;
    let items = [...map.values()];

    if (f.cargo_num) {
      const needle = f.cargo_num.toLowerCase();
      items = items.filter((r) => r.cargo_num.toLowerCase().includes(needle));
    }
    if (f.status) items = items.filter((r) => r.status === f.status);
    if (f.statuses && f.statuses.length > 0) {
      items = items.filter((r) => f.statuses!.includes(r.status));
    }
    if (f.auc_type && f.auc_type.length > 0) {
      items = items.filter((r) => f.auc_type!.includes(r.auc_type));
    }
    if (f.load_city_id !== undefined) {
      items = items.filter((r) => r.points[0].city_id === f.load_city_id);
    }
    if (f.unload_city_id !== undefined) {
      items = items.filter((r) => r.points[r.points.length - 1].city_id === f.unload_city_id);
    }
    if (f.load_date_from) {
      items = items.filter((r) => r.points[0].date_from >= new Date(f.load_date_from!).toISOString());
    }
    if (f.load_date_to) {
      const to = new Date(f.load_date_to);
      to.setHours(23, 59, 59, 999);
      items = items.filter((r) => r.points[0].date_from <= to.toISOString());
    }
    if (f.is_available !== undefined) {
      items = items.filter((r) => canSetBet(r).allowed === f.is_available);
    }
    if (f.is_bidder !== undefined) {
      items = items.filter((r) => (myBet(r) !== undefined) === f.is_bidder);
    }
    if (f.price_from !== undefined) {
      items = items.filter((r) => !r.restrictions.no_view_cargo_price && r.current_price >= f.price_from!);
    }
    if (f.price_to !== undefined) {
      items = items.filter((r) => !r.restrictions.no_view_cargo_price && r.current_price <= f.price_to!);
    }

    // Активные первыми, затем по дате погрузки
    items.sort((a, b) => {
      const activeDiff = Number(b.status === 'Active') - Number(a.status === 'Active');
      if (activeDiff !== 0) return activeDiff;
      return a.points[0].date_from.localeCompare(b.points[0].date_from);
    });

    const { per_page } = request.pagination;
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / per_page));
    const page = Math.min(request.pagination.page, totalPages);
    const start = (page - 1) * per_page;

    return {
      items: items.slice(start, start + per_page).map(toListItem),
      pagination: { page, per_page, total, total_pages: totalPages },
    };
  }

  function getDetail(uuid: string): AuctionDetail | null {
    const record = map.get(uuid);
    return record ? toDetail(record) : null;
  }

  function getBets(uuid: string): BetsResponse | null {
    const record = map.get(uuid);
    return record ? toBetsResponse(record) : null;
  }

  function isBetsHidden(uuid: string): boolean {
    return map.get(uuid)?.restrictions.hide_bets_history ?? false;
  }

  function placeBet(uuid: string, body: CreateBetRequest): PlaceBetResult {
    const record = map.get(uuid);
    if (!record) {
      return { status: 404, body: { message: 'Аукцион не найден' } };
    }

    const allowed = canSetBet(record);
    if (!allowed.allowed) {
      return validationError('price', allowed.reason ?? 'Ставка недоступна');
    }

    // Сценарий race: при первой попытке «другой участник» перебивает цену
    if (record.uuid === SCENARIO_UUIDS.race && !record.race_bot_fired) {
      record.race_bot_fired = true;
      const dir = record.auc_type === 'Up' ? 1 : -1;
      record.bets.push({
        uuid: `bet-${record.uuid}-bot`,
        price: record.current_price + dir * record.bet_step,
        price_with_vat: 0,
        carrier: { name: 'ООО «БыстраяСтавка»', is_me: false },
        rating_place: null,
        is_winner: false,
        is_canceled: false,
        cancel_reason: null,
        created_at: new Date().toISOString(),
      });
      recompute(record);
      return validationError(
        'price',
        'Ваша ставка уже перебита другим участником — обновите цену',
      );
    }

    const error = validateBetPrice(betRules(record), body.price);
    if (error) {
      return validationError('price', error);
    }

    const existing = myBet(record);
    let bet: BetRecord;
    if (existing) {
      existing.price = body.price;
      existing.created_at = new Date().toISOString();
      bet = existing;
    } else {
      bet = {
        uuid: `bet-${record.uuid}-my`,
        price: body.price,
        price_with_vat: 0,
        carrier: { name: 'ООО «Моя Логистика»', is_me: true },
        rating_place: null,
        is_winner: false,
        is_canceled: false,
        cancel_reason: null,
        created_at: new Date().toISOString(),
      };
      record.bets.push(bet);
    }

    recompute(record);

    return {
      status: 201,
      body: { bet: { ...bet, carrier: { ...bet.carrier } } },
    };
  }

  /** Для тестов: прямой доступ к записи. */
  function getRecord(uuid: string): AuctionRecord | undefined {
    return map.get(uuid);
  }

  return { list, getDetail, getBets, isBetsHidden, placeBet, getRecord };
}

export type MockDb = ReturnType<typeof createDb>;
