import { describe, expect, it } from 'vitest';
import { makePlaceBetSchema } from './place-bet-form.schema';

const downRules = {
  auc_type: 'Down' as const,
  current: 100000,
  bet_step: 1000,
  price_min: 60000,
  price_max: null,
};

describe('makePlaceBetSchema — аукцион на понижение', () => {
  const schema = makePlaceBetSchema(downRules);

  it('корректная ставка current - step проходит', () => {
    expect(schema.safeParse({ price: 99000 }).success).toBe(true);
  });

  it('цена обязательна', () => {
    const result = schema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('цена должна быть больше 0', () => {
    expect(schema.safeParse({ price: -5 }).success).toBe(false);
    expect(schema.safeParse({ price: 0 }).success).toBe(false);
  });

  it('ставка равная текущей цене отклоняется (нужен шаг вниз)', () => {
    expect(schema.safeParse({ price: 100000 }).success).toBe(false);
  });

  it('ставка ниже min отклоняется', () => {
    expect(schema.safeParse({ price: 59000 }).success).toBe(false);
  });

  it('ставка не кратная шагу отклоняется', () => {
    expect(schema.safeParse({ price: 98500 }).success).toBe(false);
  });

  it('комментарий длиннее 500 символов отклоняется', () => {
    expect(schema.safeParse({ price: 99000, comment: 'а'.repeat(501) }).success).toBe(false);
  });
});

describe('makePlaceBetSchema — другие типы аукционов', () => {
  it('Up: ставка ниже current + step отклоняется, выше — проходит', () => {
    const schema = makePlaceBetSchema({
      auc_type: 'Up',
      current: 100000,
      bet_step: 1000,
      price_min: null,
      price_max: 150000,
    });
    expect(schema.safeParse({ price: 100500 }).success).toBe(false);
    expect(schema.safeParse({ price: 101000 }).success).toBe(true);
    expect(schema.safeParse({ price: 151000 }).success).toBe(false); // выше max
  });

  it('FixPrice: только точное совпадение с ценой', () => {
    const schema = makePlaceBetSchema({
      auc_type: 'FixPrice',
      current: 80000,
      bet_step: 1000,
      price_min: null,
      price_max: null,
    });
    expect(schema.safeParse({ price: 80000 }).success).toBe(true);
    expect(schema.safeParse({ price: 79000 }).success).toBe(false);
  });

  it('Request со скрытой ценой: любая положительная цена в границах', () => {
    const schema = makePlaceBetSchema({
      auc_type: 'Request',
      current: null,
      bet_step: 500,
      price_min: null,
      price_max: null,
    });
    expect(schema.safeParse({ price: 12345 }).success).toBe(true);
  });
});
