import { z } from 'zod';
import { AuctionStatusSchema, AuctionTypeSchema } from '@/shared/api/contracts';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ожидается дата YYYY-MM-DD');

/**
 * Схема search params списка аукционов.
 * Ключевое свойство — по-полевые .catch(): мусорное значение одного параметра
 * деградирует только его самого (page=abc -> 1, битый enum -> undefined),
 * не ломая остальные фильтры.
 */
export const auctionsSearchSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  cargo_num: z.string().trim().min(1).max(50).optional().catch(undefined),
  status: AuctionStatusSchema.optional().catch(undefined),
  statuses: z.array(AuctionStatusSchema).min(1).optional().catch(undefined),
  auc_type: z.array(AuctionTypeSchema).min(1).optional().catch(undefined),
  load_city_id: z.coerce.number().int().positive().optional().catch(undefined),
  unload_city_id: z.coerce.number().int().positive().optional().catch(undefined),
  load_date_from: isoDate.optional().catch(undefined),
  load_date_to: isoDate.optional().catch(undefined),
  is_available: z.boolean().optional().catch(undefined),
  is_bidder: z.boolean().optional().catch(undefined),
  price_from: z.coerce.number().nonnegative().optional().catch(undefined),
  price_to: z.coerce.number().nonnegative().optional().catch(undefined),
});

export type AuctionsSearch = z.infer<typeof auctionsSearchSchema>;

export const DEFAULT_AUCTIONS_SEARCH: AuctionsSearch = { page: 1 };

/** Есть ли активные фильтры (для кнопки сброса и empty state). */
export function hasActiveFilters(search: AuctionsSearch): boolean {
  return Object.entries(search).some(
    ([key, value]) => key !== 'page' && value !== undefined,
  );
}
