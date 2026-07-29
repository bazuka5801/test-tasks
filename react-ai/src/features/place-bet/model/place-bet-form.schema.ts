import { z } from 'zod';
import type { AuctionDetail } from '@/shared/api/contracts';
import { validateBetPrice, type BetRules } from '@/shared/lib/bet-rules';

/**
 * Фабрика Zod-схемы формы ставки: цена обязательна, > 0, учитывает
 * min/max/step и направление торгов через общие с MSW правила bet-rules.
 */
export function makePlaceBetSchema(rules: BetRules) {
  return z
    .object({
      price: z
        .number({
          required_error: 'Укажите цену ставки',
          invalid_type_error: 'Укажите цену ставки',
        })
        .positive('Цена должна быть больше 0'),
      comment: z.string().max(500, 'Комментарий не длиннее 500 символов').optional(),
    })
    .superRefine((values, ctx) => {
      const error = validateBetPrice(rules, values.price);
      if (error) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['price'], message: error });
      }
    });
}

export type PlaceBetFormValues = z.infer<ReturnType<typeof makePlaceBetSchema>>;

export function betRulesFromDetail(detail: AuctionDetail): BetRules {
  return {
    auc_type: detail.auc_type,
    current: detail.price.current,
    bet_step: detail.trading.bet_step,
    price_min: detail.trading.price_min,
    price_max: detail.trading.price_max,
  };
}
