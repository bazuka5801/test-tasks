import { z } from 'zod';

export const BetSchema = z.object({
  uuid: z.string(),
  /** Цена без НДС */
  price: z.number(),
  price_with_vat: z.number(),
  carrier: z.object({
    name: z.string(),
    is_me: z.boolean(),
  }),
  /** Место в рейтинге среди активных ставок; null для отменённых */
  rating_place: z.number().nullable(),
  is_winner: z.boolean(),
  is_canceled: z.boolean(),
  cancel_reason: z.string().nullable(),
  created_at: z.string(),
});
export type Bet = z.infer<typeof BetSchema>;

export const BetsResponseSchema = z.object({
  items: z.array(BetSchema),
  participants_count: z.number(),
});
export type BetsResponse = z.infer<typeof BetsResponseSchema>;

export const CreateBetRequestSchema = z.object({
  price: z.number().positive(),
  comment: z.string().max(500).optional(),
});
export type CreateBetRequest = z.infer<typeof CreateBetRequestSchema>;

export const CreateBetResponseSchema = z.object({
  bet: BetSchema,
});
export type CreateBetResponse = z.infer<typeof CreateBetResponseSchema>;
