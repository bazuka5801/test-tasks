/**
 * Известные uuid для демонстрации edge cases (задокументированы в README).
 * Открываются напрямую: /auctions/<uuid>
 */
export const SCENARIO_UUIDS = {
  /** GET detail отвечает 500 — error state с retry */
  serverError: 'demo-server-error',
  /** GET detail отвечает с задержкой 3 секунды — skeleton */
  slow: 'demo-slow',
  /** hide_bets_history: история ставок скрыта */
  hiddenBets: 'demo-hidden-bets',
  /** hide_points_address_and_contacts: адреса и контакты скрыты */
  hiddenContacts: 'demo-hidden-contacts',
  /** no_view_cargo_price: цена груза скрыта */
  noPrice: 'demo-no-price',
  /** Завершённый аукцион, моя ставка победила (Winner, ставка недоступна) */
  won: 'demo-won',
  /** Активный, но организатор запретил ставки (can_set_bet=false с причиной) */
  betForbidden: 'demo-bet-forbidden',
  /** Есть отменённые ставки с причиной отмены */
  canceledBets: 'demo-canceled-bets',
  /** Аукцион с фиксированной ценой */
  fixPrice: 'demo-fix-price',
  /** Активный аукцион без ставок — empty state списка ставок */
  emptyBets: 'demo-empty-bets',
  /**
   * Демо 422: при первой попытке ставки «другой участник» перебивает цену,
   * сервер отвечает 422; вторая попытка (с новой ценой) проходит.
   */
  race: 'demo-race',
} as const;
