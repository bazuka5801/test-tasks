import { describe, expect, it } from 'vitest';
import { AUCTIONS_PER_PAGE, buildListRequest } from './build-list-request';

describe('buildListRequest', () => {
  it('page -> pagination, пустые фильтры не попадают в тело', () => {
    const request = buildListRequest({ page: 2 });
    expect(request).toEqual({
      pagination: { page: 2, per_page: AUCTIONS_PER_PAGE },
      filters: {},
    });
  });

  it('undefined-поля вырезаются, заданные проходят', () => {
    const request = buildListRequest({
      page: 1,
      cargo_num: 'З-26',
      statuses: ['Active'],
      load_city_id: 3,
      is_available: true,
    });
    expect(Object.keys(request.filters).sort()).toEqual([
      'cargo_num',
      'is_available',
      'load_city_id',
      'statuses',
    ]);
  });

  it('перепутанные границы цен нормализуются (swap)', () => {
    const request = buildListRequest({ page: 1, price_from: 200000, price_to: 50000 });
    expect(request.filters.price_from).toBe(50000);
    expect(request.filters.price_to).toBe(200000);
  });

  it('одна граница цены проходит без нормализации', () => {
    const request = buildListRequest({ page: 1, price_from: 100 });
    expect(request.filters.price_from).toBe(100);
    expect(request.filters.price_to).toBeUndefined();
  });
});
