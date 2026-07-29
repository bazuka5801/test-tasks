import type { AuctionsListFilters, AuctionsListRequest } from '@/shared/api/contracts';
import type { AuctionsSearch } from './auctions-search.schema';

export const AUCTIONS_PER_PAGE = 10;

/**
 * Чистый маппер: search params -> тело POST /auctions/list.
 * Убирает undefined-поля и нормализует перепутанные границы цен.
 */
export function buildListRequest(search: AuctionsSearch): AuctionsListRequest {
  let { price_from, price_to } = search;
  if (price_from !== undefined && price_to !== undefined && price_from > price_to) {
    [price_from, price_to] = [price_to, price_from];
  }

  const filters: AuctionsListFilters = {};
  if (search.cargo_num !== undefined) filters.cargo_num = search.cargo_num;
  if (search.status !== undefined) filters.status = search.status;
  if (search.statuses !== undefined) filters.statuses = search.statuses;
  if (search.auc_type !== undefined) filters.auc_type = search.auc_type;
  if (search.load_city_id !== undefined) filters.load_city_id = search.load_city_id;
  if (search.unload_city_id !== undefined) filters.unload_city_id = search.unload_city_id;
  if (search.load_date_from !== undefined) filters.load_date_from = search.load_date_from;
  if (search.load_date_to !== undefined) filters.load_date_to = search.load_date_to;
  if (search.is_available !== undefined) filters.is_available = search.is_available;
  if (search.is_bidder !== undefined) filters.is_bidder = search.is_bidder;
  if (price_from !== undefined) filters.price_from = price_from;
  if (price_to !== undefined) filters.price_to = price_to;

  return {
    pagination: { page: search.page, per_page: AUCTIONS_PER_PAGE },
    filters,
  };
}
