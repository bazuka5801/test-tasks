import { z } from 'zod';
import {
  AuctionStatusSchema,
  AuctionTypeSchema,
  BodyTypeSchema,
  PaginationRequestSchema,
  PaginationResponseSchema,
  UserTradingStatusSchema,
} from './common.dto';

export const RoutePointSchema = z.object({
  uuid: z.string(),
  type: z.enum(['load', 'unload']),
  city_id: z.number(),
  city_name: z.string(),
  /** null, когда hide_points_address_and_contacts */
  address: z.string().nullable(),
  contact_name: z.string().nullable(),
  contact_phone: z.string().nullable(),
  date_from: z.string(),
  date_to: z.string().nullable(),
});
export type RoutePoint = z.infer<typeof RoutePointSchema>;

export const CargoSchema = z.object({
  name: z.string(),
  weight_tn: z.number(),
  volume_m3: z.number(),
  body_types: z.array(BodyTypeSchema),
});
export type Cargo = z.infer<typeof CargoSchema>;

export const AuctionPriceSchema = z.object({
  /** null, когда no_view_cargo_price */
  current: z.number().nullable(),
  per_km: z.number().nullable(),
  bet_step: z.number(),
  currency: z.literal('RUB'),
  with_vat: z.boolean(),
});
export type AuctionPrice = z.infer<typeof AuctionPriceSchema>;

export const AuctionListItemSchema = z.object({
  uuid: z.string(),
  cargo_num: z.string(),
  auc_type: AuctionTypeSchema,
  status: AuctionStatusSchema,
  trading: z.object({
    user_status: UserTradingStatusSchema,
    has_my_bet: z.boolean(),
    can_set_bet: z.boolean(),
  }),
  route: z.object({
    load_city: z.string(),
    load_city_id: z.number(),
    unload_city: z.string(),
    unload_city_id: z.number(),
    distance_km: z.number(),
    load_date: z.string(),
    unload_date: z.string(),
    points_count: z.number(),
  }),
  cargo: CargoSchema,
  price: AuctionPriceSchema,
  hide_bets_history: z.boolean(),
  ends_at: z.string().nullable(),
});
export type AuctionListItem = z.infer<typeof AuctionListItemSchema>;

export const AuctionsListFiltersSchema = z.object({
  cargo_num: z.string().optional(),
  status: AuctionStatusSchema.optional(),
  statuses: z.array(AuctionStatusSchema).optional(),
  auc_type: z.array(AuctionTypeSchema).optional(),
  load_city_id: z.number().optional(),
  unload_city_id: z.number().optional(),
  load_date_from: z.string().optional(),
  load_date_to: z.string().optional(),
  is_available: z.boolean().optional(),
  is_bidder: z.boolean().optional(),
  price_from: z.number().optional(),
  price_to: z.number().optional(),
});
export type AuctionsListFilters = z.infer<typeof AuctionsListFiltersSchema>;

export const AuctionsListRequestSchema = z.object({
  pagination: PaginationRequestSchema,
  filters: AuctionsListFiltersSchema,
});
export type AuctionsListRequest = z.infer<typeof AuctionsListRequestSchema>;

export const AuctionsListResponseSchema = z.object({
  items: z.array(AuctionListItemSchema),
  pagination: PaginationResponseSchema,
});
export type AuctionsListResponse = z.infer<typeof AuctionsListResponseSchema>;

export const AuctionRestrictionsSchema = z.object({
  hide_bets_history: z.boolean(),
  hide_points_address_and_contacts: z.boolean(),
  no_view_cargo_price: z.boolean(),
});
export type AuctionRestrictions = z.infer<typeof AuctionRestrictionsSchema>;

export const AuctionDetailSchema = AuctionListItemSchema.omit({
  route: true,
  hide_bets_history: true,
  trading: true,
}).extend({
  restrictions: AuctionRestrictionsSchema,
  trading: z.object({
    user_status: UserTradingStatusSchema,
    has_my_bet: z.boolean(),
    can_set_bet: z.boolean(),
    /** Причина недоступности ставки, когда can_set_bet = false */
    cant_set_bet_reason: z.string().nullable(),
    my_bet: z.object({ price: z.number(), created_at: z.string() }).nullable(),
    price_min: z.number().nullable(),
    price_max: z.number().nullable(),
    bet_step: z.number(),
    /** Подсказка «следующая допустимая цена»; null, когда no_view_cargo_price */
    available_price: z.number().nullable(),
    starts_at: z.string(),
    ends_at: z.string().nullable(),
  }),
  organizer: z.object({
    name: z.string(),
    inn: z.string(),
    /** null, когда контакты скрыты (hide_points_address_and_contacts) */
    contact: z
      .object({ name: z.string(), phone: z.string(), email: z.string() })
      .nullable(),
  }),
  points: z.array(RoutePointSchema),
  distance_km: z.number(),
  vehicle_requirements: z.object({
    body_types: z.array(BodyTypeSchema),
    load_types: z.array(z.string()),
    temperature: z.string().nullable(),
  }),
  payment: z.object({
    terms_days: z.number(),
    type: z.enum(['VAT', 'NoVAT', 'Cash']),
    description: z.string(),
  }),
});
export type AuctionDetail = z.infer<typeof AuctionDetailSchema>;
