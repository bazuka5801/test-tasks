import { z } from 'zod';

export const AuctionTypeSchema = z.enum(['Request', 'Up', 'Down', 'FixPrice']);
export type AuctionType = z.infer<typeof AuctionTypeSchema>;

export const AuctionStatusSchema = z.enum(['Pending', 'Active', 'Completed', 'Canceled']);
export type AuctionStatus = z.infer<typeof AuctionStatusSchema>;

export const UserTradingStatusSchema = z.enum([
  'NotParticipating',
  'Leading',
  'Losing',
  'Winner',
  'Loser',
]);
export type UserTradingStatus = z.infer<typeof UserTradingStatusSchema>;

export const BodyTypeSchema = z.enum(['Tent', 'Ref', 'Izoterm', 'Board', 'Container']);
export type BodyType = z.infer<typeof BodyTypeSchema>;

export const PaginationRequestSchema = z.object({
  page: z.number().int().min(1),
  per_page: z.number().int().min(1).max(100),
});
export type PaginationRequest = z.infer<typeof PaginationRequestSchema>;

export const PaginationResponseSchema = PaginationRequestSchema.extend({
  total: z.number().int().nonnegative(),
  total_pages: z.number().int().nonnegative(),
});
export type PaginationResponse = z.infer<typeof PaginationResponseSchema>;

/** Формат 422-ошибки валидации: { message, errors: { field: [messages] } } */
export const ValidationErrorSchema = z.object({
  message: z.string(),
  errors: z.record(z.string(), z.array(z.string())),
});
export type ValidationError = z.infer<typeof ValidationErrorSchema>;

export const ApiMessageSchema = z.object({ message: z.string() });
