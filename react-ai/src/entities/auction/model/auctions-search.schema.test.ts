import { describe, expect, it } from 'vitest';
import { auctionsSearchSchema, hasActiveFilters } from './auctions-search.schema';

describe('auctionsSearchSchema', () => {
  it('пустой ввод -> дефолтная страница 1', () => {
    expect(auctionsSearchSchema.parse({})).toEqual({ page: 1 });
  });

  it('валидные параметры проходят как есть', () => {
    const result = auctionsSearchSchema.parse({
      page: 3,
      cargo_num: 'З-26-08001',
      statuses: ['Active', 'Pending'],
      auc_type: ['Down'],
      load_city_id: 1,
      price_from: 10000,
      price_to: 200000,
      is_bidder: true,
      load_date_from: '2026-07-01',
    });
    expect(result.page).toBe(3);
    expect(result.statuses).toEqual(['Active', 'Pending']);
    expect(result.auc_type).toEqual(['Down']);
    expect(result.load_date_from).toBe('2026-07-01');
  });

  it('мусорный page деградирует в 1, не ломая остальное', () => {
    const result = auctionsSearchSchema.parse({ page: 'abc', cargo_num: 'З-26' });
    expect(result.page).toBe(1);
    expect(result.cargo_num).toBe('З-26');
  });

  it('битый enum в statuses деградирует только сам себя', () => {
    const result = auctionsSearchSchema.parse({
      statuses: ['Hacked'],
      auc_type: ['Down'],
      page: 2,
    });
    expect(result.statuses).toBeUndefined();
    expect(result.auc_type).toEqual(['Down']);
    expect(result.page).toBe(2);
  });

  it('невалидная дата и отрицательная цена отбрасываются', () => {
    const result = auctionsSearchSchema.parse({
      load_date_from: '01.07.2026',
      price_from: -100,
    });
    expect(result.load_date_from).toBeUndefined();
    expect(result.price_from).toBeUndefined();
  });

  it('page=0 и page=-5 деградируют в 1', () => {
    expect(auctionsSearchSchema.parse({ page: 0 }).page).toBe(1);
    expect(auctionsSearchSchema.parse({ page: -5 }).page).toBe(1);
  });

  it('hasActiveFilters игнорирует page', () => {
    expect(hasActiveFilters({ page: 5 })).toBe(false);
    expect(hasActiveFilters({ page: 1, cargo_num: 'x' })).toBe(true);
  });
});
