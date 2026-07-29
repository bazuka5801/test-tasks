import { HttpResponse, delay, http } from 'msw';
import { AuctionsListRequestSchema, CreateBetRequestSchema } from '@/shared/api/contracts';
import { createDb } from './db';
import { SCENARIO_UUIDS } from './scenarios';

const db = createDb();

/** Реалистичная сетевая задержка; VITE_MSW_DELAY=0 отключает. */
async function networkDelay(): Promise<void> {
  const forced = Number(import.meta.env.VITE_MSW_DELAY ?? NaN);
  await delay(Number.isFinite(forced) ? forced : 300 + Math.random() * 400);
}

export const handlers = [
  http.post('/auctions/list', async ({ request }) => {
    await networkDelay();
    const parsed = AuctionsListRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return HttpResponse.json(
        { message: 'Некорректный запрос', errors: { body: [parsed.error.message] } },
        { status: 422 },
      );
    }
    return HttpResponse.json(db.list(parsed.data));
  }),

  http.get('/auctions/:auctionUuid', async ({ params }) => {
    const uuid = String(params.auctionUuid);
    if (uuid === SCENARIO_UUIDS.serverError) {
      await networkDelay();
      return HttpResponse.json({ message: 'Внутренняя ошибка сервера' }, { status: 500 });
    }
    if (uuid === SCENARIO_UUIDS.slow) {
      await delay(3000);
    } else {
      await networkDelay();
    }
    const detail = db.getDetail(uuid);
    if (!detail) {
      return HttpResponse.json({ message: 'Аукцион не найден' }, { status: 404 });
    }
    return HttpResponse.json(detail);
  }),

  http.get('/auctions/:auctionUuid/bets', async ({ params }) => {
    await networkDelay();
    const uuid = String(params.auctionUuid);
    const bets = db.getBets(uuid);
    if (!bets) {
      return HttpResponse.json({ message: 'Аукцион не найден' }, { status: 404 });
    }
    if (db.isBetsHidden(uuid)) {
      return HttpResponse.json(
        { message: 'История ставок скрыта организатором' },
        { status: 403 },
      );
    }
    return HttpResponse.json(bets);
  }),

  http.post('/auctions/:auctionUuid/bets', async ({ params, request }) => {
    await networkDelay();
    const uuid = String(params.auctionUuid);
    const parsed = CreateBetRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return HttpResponse.json(
        {
          message: 'Некорректные данные ставки',
          errors: { price: ['Цена обязательна и должна быть больше 0'] },
        },
        { status: 422 },
      );
    }
    const result = db.placeBet(uuid, parsed.data);
    return HttpResponse.json(result.body, { status: result.status });
  }),
];
