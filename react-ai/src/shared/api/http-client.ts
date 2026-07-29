import type { z } from 'zod';
import { ValidationErrorSchema, type ValidationError } from './contracts';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly validation?: ValidationError,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions<T> {
  method?: 'GET' | 'POST';
  body?: unknown;
  schema: z.ZodType<T>;
}

/**
 * Тонкая обёртка над fetch: JSON, типизация ответа контрактной Zod-схемой.
 * В dev ответ парсится схемой — это runtime-гарантия того, что MSW-моки
 * соответствуют контракту.
 */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, schema }: RequestOptions<T>,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      // тело может отсутствовать
    }
    if (response.status === 422) {
      const parsed = ValidationErrorSchema.safeParse(payload);
      if (parsed.success) {
        throw new ApiError(422, parsed.data.message, parsed.data);
      }
    }
    const message =
      payload !== null &&
      typeof payload === 'object' &&
      'message' in payload &&
      typeof payload.message === 'string'
        ? payload.message
        : `Ошибка запроса (${response.status})`;
    throw new ApiError(response.status, message);
  }

  const data: unknown = await response.json();
  if (import.meta.env.DEV) {
    return schema.parse(data);
  }
  return data as T;
}
