import type {
  AuctionStatus,
  AuctionType,
  BodyType,
  RoutePoint,
} from '@/shared/api/contracts';
import { CITIES, roadDistanceKm, type City } from '@/shared/config/cities';
import { dayjs } from '@/shared/lib/dates';
import { SCENARIO_UUIDS } from './scenarios';

/** Внутренняя запись «БД» моков: единый источник для list/detail/bets. */
export interface BetRecord {
  uuid: string;
  price: number;
  price_with_vat: number;
  carrier: { name: string; is_me: boolean };
  rating_place: number | null;
  is_winner: boolean;
  is_canceled: boolean;
  cancel_reason: string | null;
  created_at: string;
}

export interface AuctionRecord {
  uuid: string;
  cargo_num: string;
  auc_type: AuctionType;
  status: AuctionStatus;
  start_price: number;
  /** Реальная текущая цена (проекции могут её скрывать) */
  current_price: number;
  bet_step: number;
  price_min: number | null;
  price_max: number | null;
  with_vat: boolean;
  restrictions: {
    hide_bets_history: boolean;
    hide_points_address_and_contacts: boolean;
    no_view_cargo_price: boolean;
  };
  /** Если задана — ставка недоступна даже в активном аукционе */
  bet_disabled_reason: string | null;
  points: RoutePoint[];
  distance_km: number;
  cargo: { name: string; weight_tn: number; volume_m3: number; body_types: BodyType[] };
  vehicle_requirements: { body_types: BodyType[]; load_types: string[]; temperature: string | null };
  payment: { terms_days: number; type: 'VAT' | 'NoVAT' | 'Cash'; description: string };
  organizer: { name: string; inn: string; contact: { name: string; phone: string; email: string } };
  starts_at: string;
  ends_at: string | null;
  bets: BetRecord[];
  /** Для сценария race: бот уже перебивал цену */
  race_bot_fired: boolean;
}

/** Детерминированный PRNG — сид стабилен между перезагрузками. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);
const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];

const CARGO_NAMES = [
  'Металлопрокат',
  'Продукты питания',
  'Стройматериалы',
  'Мебель',
  'Бытовая техника',
  'Автозапчасти',
  'Бумага и картон',
  'Напитки',
  'Полимерное сырьё',
  'Сельхозпродукция',
];

const CARRIERS = [
  'ООО «ТрансЛогистик»',
  'ИП Смирнов А. В.',
  'ООО «АвтоГруз»',
  'ООО «Магистраль»',
  'ИП Козлов Д. С.',
  'ООО «СеверТранс»',
  'ООО «ВолгаКарго»',
];

const MY_CARRIER = 'ООО «Моя Логистика»';

const ORGANIZERS = [
  { name: 'АО «РусЛоджистик»', inn: '7701234567' },
  { name: 'ООО «ГрузОператор»', inn: '5027118745' },
  { name: 'АО «Торговый Дом Волга»', inn: '6316001122' },
];

const CONTACTS = [
  { name: 'Ирина Петрова', phone: '+7 (495) 120-45-67', email: 'i.petrova@example.ru' },
  { name: 'Сергей Иванов', phone: '+7 (812) 300-12-34', email: 's.ivanov@example.ru' },
  { name: 'Ольга Кузнецова', phone: '+7 (846) 250-78-90', email: 'o.kuznetsova@example.ru' },
];

const BODY_TYPES: BodyType[] = ['Tent', 'Ref', 'Izoterm', 'Board', 'Container'];
const LOAD_TYPES = ['задняя', 'боковая', 'верхняя'];

const BASE = dayjs().startOf('day');

let pointUuidCounter = 0;

function makePoints(loadCity: City, unloadCity: City, loadDayOffset: number): RoutePoint[] {
  const streets = ['Промышленная', 'Складская', 'Заводская', 'Логистическая', 'Портовая'];
  const makePoint = (type: 'load' | 'unload', city: City, dayOffset: number): RoutePoint => ({
    uuid: `point-${++pointUuidCounter}`,
    type,
    city_id: city.id,
    city_name: city.name,
    address: `ул. ${pick(streets)}, д. ${int(1, 120)}`,
    contact_name: pick(CONTACTS).name,
    contact_phone: pick(CONTACTS).phone,
    date_from: BASE.add(dayOffset, 'day').hour(int(8, 12)).toISOString(),
    date_to: rand() > 0.5 ? BASE.add(dayOffset, 'day').hour(int(14, 20)).toISOString() : null,
  });

  const travelDays = Math.max(1, Math.round(roadDistanceKm(loadCity, unloadCity) / 700));
  const points = [makePoint('load', loadCity, loadDayOffset)];
  if (rand() > 0.75) {
    const midCity = pick(CITIES.filter((c) => c.id !== loadCity.id && c.id !== unloadCity.id));
    points.push(makePoint('unload', midCity, loadDayOffset + Math.max(1, travelDays - 1)));
  }
  points.push(makePoint('unload', unloadCity, loadDayOffset + travelDays));
  return points;
}

export interface MakeAuctionOverrides {
  uuid?: string;
  auc_type?: AuctionType;
  status?: AuctionStatus;
  restrictions?: Partial<AuctionRecord['restrictions']>;
  bet_disabled_reason?: string | null;
  withMyBet?: boolean;
  withBets?: boolean;
  withCanceledBet?: boolean;
  loadDayOffset?: number;
}

let cargoNumCounter = 8000;

export function makeAuction(overrides: MakeAuctionOverrides = {}): AuctionRecord {
  const loadCity = pick(CITIES);
  const unloadCity = pick(CITIES.filter((c) => c.id !== loadCity.id));
  const distance = roadDistanceKm(loadCity, unloadCity);
  const aucType = overrides.auc_type ?? pick(['Down', 'Down', 'Down', 'Up', 'Request', 'FixPrice'] as const);
  const status = overrides.status ?? pick(['Active', 'Active', 'Active', 'Pending', 'Completed', 'Canceled'] as const);
  const loadDayOffset =
    overrides.loadDayOffset ?? (status === 'Completed' || status === 'Canceled' ? int(-14, -2) : int(0, 21));

  const startPrice = Math.round((distance * int(35, 60)) / 1000) * 1000;
  const betStep = pick([500, 1000, 2000] as const);
  const bodyType = pick(BODY_TYPES);
  const organizer = pick(ORGANIZERS);

  cargoNumCounter += 1;
  const record: AuctionRecord = {
    uuid: overrides.uuid ?? `auc-${String(cargoNumCounter).padStart(5, '0')}`,
    cargo_num: `З-26-${String(cargoNumCounter).padStart(5, '0')}`,
    auc_type: aucType,
    status,
    start_price: startPrice,
    current_price: startPrice,
    bet_step: betStep,
    price_min: aucType === 'Down' && rand() > 0.4 ? Math.round((startPrice * 0.6) / 1000) * 1000 : null,
    price_max: aucType === 'Up' ? Math.round((startPrice * 1.5) / 1000) * 1000 : null,
    with_vat: rand() > 0.3,
    restrictions: {
      hide_bets_history: false,
      hide_points_address_and_contacts: false,
      no_view_cargo_price: false,
      ...overrides.restrictions,
    },
    bet_disabled_reason: overrides.bet_disabled_reason ?? null,
    points: makePoints(loadCity, unloadCity, loadDayOffset),
    distance_km: distance,
    cargo: {
      name: pick(CARGO_NAMES),
      weight_tn: int(5, 20),
      volume_m3: int(20, 90),
      body_types: [bodyType],
    },
    vehicle_requirements: {
      body_types: [bodyType],
      load_types: [pick(LOAD_TYPES)],
      temperature: bodyType === 'Ref' ? `от ${int(-20, -15)}°C до ${int(0, 5)}°C` : null,
    },
    payment: {
      terms_days: pick([7, 14, 30] as const),
      type: pick(['VAT', 'VAT', 'NoVAT', 'Cash'] as const),
      description: `Оплата по оригиналам документов в течение ${pick([7, 14, 30] as const)} банковских дней`,
    },
    organizer: { ...organizer, contact: pick(CONTACTS) },
    starts_at: BASE.add(loadDayOffset - int(3, 7), 'day').toISOString(),
    ends_at: status === 'Active' ? BASE.add(loadDayOffset, 'day').hour(18).toISOString() : null,
    bets: [],
    race_bot_fired: false,
  };

  const withBets = overrides.withBets ?? rand() > 0.45;
  if (withBets && record.auc_type !== 'FixPrice') {
    const betsCount = int(2, 5);
    const dir = record.auc_type === 'Up' ? 1 : -1;
    const carriers = [...CARRIERS].sort(() => rand() - 0.5).slice(0, betsCount);
    carriers.forEach((carrier, i) => {
      record.bets.push({
        uuid: `bet-${record.uuid}-${i}`,
        price: record.start_price + dir * betStep * (i + 1),
        price_with_vat: 0, // пересчитается в recompute
        carrier: { name: carrier, is_me: false },
        rating_place: null,
        is_winner: false,
        is_canceled: false,
        cancel_reason: null,
        created_at: BASE.subtract(int(1, 48), 'hour').toISOString(),
      });
    });
  }

  if (overrides.withCanceledBet) {
    record.bets.push({
      uuid: `bet-${record.uuid}-canceled`,
      price: record.start_price,
      price_with_vat: 0,
      carrier: { name: pick(CARRIERS), is_me: false },
      rating_place: null,
      is_winner: false,
      is_canceled: true,
      cancel_reason: pick(['Отменена перевозчиком', 'Отменена организатором: не подтверждены документы']),
      created_at: BASE.subtract(int(49, 72), 'hour').toISOString(),
    });
  }

  if (overrides.withMyBet && record.auc_type !== 'FixPrice') {
    const dir = record.auc_type === 'Up' ? 1 : -1;
    const best = record.bets
      .filter((b) => !b.is_canceled)
      .reduce<number | null>((acc, b) => (acc === null ? b.price : dir > 0 ? Math.max(acc, b.price) : Math.min(acc, b.price)), null);
    // Лидирую (лучше best на шаг) либо проигрываю (хуже best на шаг)
    const leading = best === null || rand() > 0.5;
    const myPrice = (best ?? record.start_price) + (leading ? dir : -dir) * betStep;
    record.bets.push({
      uuid: `bet-${record.uuid}-my`,
      price: myPrice,
      price_with_vat: 0,
      carrier: { name: MY_CARRIER, is_me: true },
      rating_place: null,
      is_winner: false,
      is_canceled: false,
      cancel_reason: null,
      created_at: BASE.subtract(int(1, 24), 'hour').toISOString(),
    });
  }

  return record;
}

export function seedRecords(): AuctionRecord[] {
  const records: AuctionRecord[] = [];

  // --- Сценарные аукционы с известными uuid (см. scenarios.ts / README) ---
  records.push(
    makeAuction({ uuid: SCENARIO_UUIDS.serverError, status: 'Active', withBets: true }),
    makeAuction({ uuid: SCENARIO_UUIDS.slow, status: 'Active', auc_type: 'Down', withBets: true }),
    makeAuction({
      uuid: SCENARIO_UUIDS.hiddenBets,
      status: 'Active',
      auc_type: 'Down',
      withBets: true,
      restrictions: { hide_bets_history: true },
    }),
    makeAuction({
      uuid: SCENARIO_UUIDS.hiddenContacts,
      status: 'Active',
      auc_type: 'Down',
      withBets: true,
      restrictions: { hide_points_address_and_contacts: true },
    }),
    makeAuction({
      uuid: SCENARIO_UUIDS.noPrice,
      status: 'Active',
      auc_type: 'Request',
      withBets: true,
      restrictions: { no_view_cargo_price: true },
    }),
    makeAuction({ uuid: SCENARIO_UUIDS.won, status: 'Completed', auc_type: 'Down', withBets: true, withMyBet: true }),
    makeAuction({
      uuid: SCENARIO_UUIDS.betForbidden,
      status: 'Active',
      auc_type: 'Down',
      withBets: true,
      bet_disabled_reason: 'Организатор ограничил круг участников торгов',
    }),
    makeAuction({
      uuid: SCENARIO_UUIDS.canceledBets,
      status: 'Active',
      auc_type: 'Down',
      withBets: true,
      withCanceledBet: true,
    }),
    makeAuction({ uuid: SCENARIO_UUIDS.fixPrice, status: 'Active', auc_type: 'FixPrice', withBets: false }),
    makeAuction({ uuid: SCENARIO_UUIDS.emptyBets, status: 'Active', auc_type: 'Down', withBets: false }),
    makeAuction({ uuid: SCENARIO_UUIDS.race, status: 'Active', auc_type: 'Down', withBets: true }),
  );

  // --- Обычные аукционы ---
  for (let i = 0; i < 32; i += 1) {
    records.push(makeAuction({ withMyBet: i % 5 === 0 }));
  }

  return records;
}
