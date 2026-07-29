import { describe, expect, it } from 'vitest';
import { createDb } from './db';
import { SCENARIO_UUIDS } from './scenarios';

describe('mock db: placeBet реально мутирует состояние', () => {
  it('ставка на пустом Down-аукционе: цена, статус и рейтинг обновляются', () => {
    const db = createDb();
    const uuid = SCENARIO_UUIDS.emptyBets;
    const before = db.getDetail(uuid)!;
    expect(before.trading.has_my_bet).toBe(false);

    const price = before.trading.available_price!;
    const result = db.placeBet(uuid, { price });
    expect(result.status).toBe(201);

    const after = db.getDetail(uuid)!;
    expect(after.price.current).toBe(price);
    expect(after.trading.has_my_bet).toBe(true);
    expect(after.trading.my_bet?.price).toBe(price);
    expect(after.trading.user_status).toBe('Leading');
    // подсказка сместилась ещё на шаг вниз
    expect(after.trading.available_price).toBe(price - after.trading.bet_step);

    const bets = db.getBets(uuid)!;
    expect(bets.items).toHaveLength(1);
    expect(bets.items[0].carrier.is_me).toBe(true);
    expect(bets.items[0].rating_place).toBe(1);
    expect(bets.participants_count).toBe(1);
  });

  it('повторная ставка заменяет мою предыдущую, а не добавляет вторую', () => {
    const db = createDb();
    const uuid = SCENARIO_UUIDS.emptyBets;
    const detail = db.getDetail(uuid)!;
    const first = detail.trading.available_price!;
    db.placeBet(uuid, { price: first });
    const second = first - detail.trading.bet_step;
    const result = db.placeBet(uuid, { price: second });
    expect(result.status).toBe(201);

    const bets = db.getBets(uuid)!;
    expect(bets.items.filter((b) => b.carrier.is_me)).toHaveLength(1);
    expect(db.getDetail(uuid)!.price.current).toBe(second);
  });

  it('рейтинг пересчитывается: моя лучшая ставка перебивает чужие', () => {
    const db = createDb();
    const uuid = SCENARIO_UUIDS.slow; // Down-аукцион со ставками из сида
    const detail = db.getDetail(uuid)!;
    const price = detail.trading.available_price!;
    db.placeBet(uuid, { price });

    const bets = db.getBets(uuid)!;
    const my = bets.items.find((b) => b.carrier.is_me)!;
    expect(my.rating_place).toBe(1);
    // остальные активные ставки сдвинулись ниже
    const others = bets.items.filter((b) => !b.carrier.is_me && !b.is_canceled);
    expect(others.every((b) => (b.rating_place ?? 0) > 1)).toBe(true);
  });

  it('невалидная цена (выше current - step) -> 422 с текстом по полю price', () => {
    const db = createDb();
    const uuid = SCENARIO_UUIDS.emptyBets;
    const detail = db.getDetail(uuid)!;
    const result = db.placeBet(uuid, { price: detail.price.current! + 500 });
    expect(result.status).toBe(422);
    if (result.status === 422) {
      expect(result.body.errors.price?.length).toBeGreaterThan(0);
    }
    // состояние не изменилось
    expect(db.getDetail(uuid)!.trading.has_my_bet).toBe(false);
  });

  it('ставка на аукционе с запретом торгов -> 422', () => {
    const db = createDb();
    const result = db.placeBet(SCENARIO_UUIDS.betForbidden, { price: 1000 });
    expect(result.status).toBe(422);
  });

  it('race-сценарий: первая попытка 422 (перебили), вторая проходит', () => {
    const db = createDb();
    const uuid = SCENARIO_UUIDS.race;
    const first = db.placeBet(uuid, { price: db.getDetail(uuid)!.trading.available_price! });
    expect(first.status).toBe(422);

    // после «перебития» доступная цена изменилась — берём актуальную
    const retryPrice = db.getDetail(uuid)!.trading.available_price!;
    const second = db.placeBet(uuid, { price: retryPrice });
    expect(second.status).toBe(201);
    expect(db.getDetail(uuid)!.trading.user_status).toBe('Leading');
  });

  it('неизвестный аукцион -> 404', () => {
    const db = createDb();
    expect(db.placeBet('no-such-auction', { price: 1000 }).status).toBe(404);
  });
});
