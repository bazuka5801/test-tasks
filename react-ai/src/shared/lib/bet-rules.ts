import type { AuctionType } from '@/shared/api/contracts';
import { formatRub } from './money';

export interface BetRules {
  auc_type: AuctionType;
  /** Текущая цена; null, когда скрыта (no_view_cargo_price) */
  current: number | null;
  bet_step: number;
  price_min: number | null;
  price_max: number | null;
}

/**
 * Единые правила допустимой цены ставки. Используются и в Zod-схеме формы,
 * и в MSW-«бэкенде» — клиент и сервер гарантированно согласованы.
 * Возвращает текст ошибки или null, если цена допустима.
 */
export function validateBetPrice(rules: BetRules, price: number): string | null {
  if (!Number.isFinite(price) || price <= 0) {
    return 'Цена должна быть больше 0';
  }
  if (rules.price_min !== null && price < rules.price_min) {
    return `Цена не может быть ниже ${formatRub(rules.price_min)}`;
  }
  if (rules.price_max !== null && price > rules.price_max) {
    return `Цена не может быть выше ${formatRub(rules.price_max)}`;
  }

  const { current, bet_step: step } = rules;
  if (current === null) {
    // Цена скрыта — проверяем только границы (как в аукционе-запросе)
    return null;
  }

  switch (rules.auc_type) {
    case 'Down': {
      const limit = current - step;
      if (price > limit) {
        return `Ставка должна быть не выше ${formatRub(limit)} (текущая цена минус шаг)`;
      }
      if ((current - price) % step !== 0) {
        return `Ставка должна быть кратна шагу ${formatRub(step)} от текущей цены`;
      }
      return null;
    }
    case 'Up': {
      const limit = current + step;
      if (price < limit) {
        return `Ставка должна быть не ниже ${formatRub(limit)} (текущая цена плюс шаг)`;
      }
      if ((price - current) % step !== 0) {
        return `Ставка должна быть кратна шагу ${formatRub(step)} от текущей цены`;
      }
      return null;
    }
    case 'FixPrice': {
      if (price !== current) {
        return `Для аукциона с фиксированной ценой ставка должна быть равна ${formatRub(current)}`;
      }
      return null;
    }
    case 'Request':
      return null;
  }
}

/** Следующая допустимая цена для подсказки в форме и available_price в DTO. */
export function nextAvailablePrice(rules: BetRules): number | null {
  const { current, bet_step: step } = rules;
  if (current === null) return null;
  switch (rules.auc_type) {
    case 'Down': {
      const next = current - step;
      return rules.price_min !== null ? Math.max(next, rules.price_min) : next;
    }
    case 'Up': {
      const next = current + step;
      return rules.price_max !== null ? Math.min(next, rules.price_max) : next;
    }
    case 'FixPrice':
      return current;
    case 'Request':
      return current;
  }
}
