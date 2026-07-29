# Грузовые аукционы — SPA (тестовое задание Frontend Developer)

[![Грузовые аукционы — нажмите для просмотра видео](docs/banner-poster.jpg)](docs/banner.mp4)

SPA для работы с грузовыми аукционами: список с фильтрами и пагинацией, детальная
страница, история ставок и установка своей ставки. Бэкенда нет — API полностью
эмулируется MSW с in-memory-хранилищем, которое **реально мутирует состояние**
после установки ставки.

## Демо основного флоу

Список → детальная (адреса скрыты организатором) → история ставок → форма ставки
→ успех: цена, статус «Лидирую» и список ставок обновились из MSW-store.

[![▶ Демо флоу — нажмите для просмотра видео](docs/auction-flow-poster.jpg)](docs/auction-flow.mp4)

*▶ Клик по картинке открывает видео (mp4) во встроенном плеере GitHub.*

## Скриншоты

| Список аукционов | Фильтры + синхронизация с URL |
| --- | --- |
| ![Список аукционов](docs/screenshots/auctions-list.jpg) | ![Фильтры](docs/screenshots/auctions-list-filtered.jpg) |

| Детальная страница | История ставок (отменённая с причиной) |
| --- | --- |
| ![Детальная страница](docs/screenshots/auction-detail.jpg) | ![История ставок](docs/screenshots/bets-history.jpg) |

| Форма ставки (по прямой ссылке) | После ставки: «Лидирую», цена обновилась |
| --- | --- |
| ![Форма ставки](docs/screenshots/place-bet-modal.jpg) | ![Успешная ставка](docs/screenshots/bet-success.jpg) |

<details>
<summary>Мобильная версия</summary>

| Список | Детальная |
| --- | --- |
| ![Мобильный список](docs/screenshots/mobile-list.jpg) | ![Мобильная детальная](docs/screenshots/mobile-detail.jpg) |

Фильтры на мобильной ширине открываются в Drawer (состояние — Zustand).

</details>

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Прочие команды:

```bash
npm run test       # vitest: 34 теста на чистую логику
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production-сборка
```

Требуется Node 20+. MSW-задержку (по умолчанию 300–700 мс) можно отключить:
`VITE_MSW_DELAY=0 npm run dev`.

## Стек

React 19 · TypeScript · Vite · TanStack Router (code-based) · TanStack Query ·
React Hook Form + Zod · MSW 2 · Zustand · Mantine 8 · Feature-Sliced Design · Vitest

## Архитектура (FSD)

```
src/
├── app/        # entry, провайдеры, роутер (code-based route tree)
├── pages/      # auctions-list, auction-detail (+info/bets табы), not-found
├── widgets/    # auction-card, auction-filters (desktop+drawer), auction-summary, bets-table
├── features/   # place-bet: форма RHF+Zod, мутация, модалка-роут
├── entities/   # auction, bet: queryOptions-фабрики, мапперы DTO→VM, zod-схема search params
└── shared/     # api (контракты-Zod, http-client, MSW-моки), config (города), lib, ui
```

Ключевые решения:

- **Контракт как код.** OpenAPI-схема задания не была передана, поэтому DTO
  спроектированы по полям из ТЗ и описаны Zod-схемами в `shared/api/contracts/`
  (типы через `z.infer`). В dev http-клиент парсит каждый ответ схемой — это
  runtime-гарантия, что MSW-моки соответствуют «спеке»: enum'ы, nullable-поля,
  формат 422 (`{ message, errors: Record<string, string[]> }`).
- **MSW как настоящий бэкенд.** `shared/api/mocks/db.ts` — in-memory-хранилище;
  list/detail/bets — проекции одних и тех же записей, поэтому после
  `POST /auctions/{uuid}/bets` пересчитываются текущая цена, рейтинг ставок,
  статус пользователя (`Leading/Losing/...`) и `available_price` — и это видно
  во всех последующих GET. Сид детерминированный (mulberry32, seed=42).
- **Правила цены ставки — одна функция** (`shared/lib/bet-rules.ts`),
  используется и в Zod-схеме формы, и в MSW-«бэкенде»: клиент и сервер
  гарантированно согласованы (направление Down/Up, кратность шагу, min/max,
  FixPrice = только точная цена).
- **URL — единственный источник состояния фильтров.** Search params валидируются
  Zod-схемой с **по-полевыми `.catch()`**: мусорный параметр (`page=abc`, битый
  enum) деградирует только сам себя, не сбрасывая остальные фильтры.
- **Роут-модалка ставки.** `/auctions/:uuid/place-bet` — дочерний роут детальной
  страницы: форма открывается по прямой ссылке; при `can_set_bet: false`
  показывается объяснение вместо формы (без тихого редиректа).
- **Prefetch по intent.** `defaultPreload: 'intent'` + loader'ы роутов греют
  detail-запрос при hover по ссылке; карточка дополнительно префетчит историю
  ставок (если она не скрыта).
- **Инвалидация после ставки.** `invalidateQueries(lists())` +
  `invalidateQueries(detail(uuid))` — ключ `bets(uuid)` построен как расширение
  `detail(uuid)`, поэтому одна инвалидация обновляет и detail, и историю ставок.
- **Zustand — точечно.** Только два стора: мобильный Drawer фильтров и «просмотренные
  аукционы» (подсветка карточек). Серверное состояние — TanStack Query,
  фильтры/пагинация/таб — URL.
- **`networkMode: 'always'`** у Query/Mutation: запросы обслуживает service
  worker, реальной сети нет — иначе onlineManager приостанавливал бы retry.

## Как проверялось

### Автотесты (npm run test)

| Файл | Что покрывает |
| --- | --- |
| `auctions-search.schema.test.ts` | parsing search params: fallback'и по-полево, page=abc → 1, битые enum'ы |
| `build-list-request.test.ts` | request builder: search → тело POST, вырезание undefined, swap перепутанных цен |
| `auction.mapper.test.ts` | ViewModel-мапперы + матрица primary action (Сделать/Изменить/Смотреть/disabled) |
| `place-bet-form.schema.test.ts` | validation schema ставки: обязательность, >0, min/max/шаг, Down/Up/FixPrice/Request |
| `db.test.ts` | MSW-store реально мутирует: цена/рейтинг/статус после ставки, replace моей ставки, 422-ветки, race-сценарий |

### Ручные сценарии (пройдены в Chrome)

Все edge cases доступны по фиксированным uuid (`shared/api/mocks/scenarios.ts`) —
открываются прямой ссылкой `/auctions/<uuid>`:

| UUID | Сценарий |
| --- | --- |
| `demo-server-error` | detail отвечает 500 → error state с кнопкой «Повторить» |
| `demo-slow` | ответ 3 секунды → skeleton детальной страницы |
| `demo-hidden-bets` | `hide_bets_history` → таб «Ставки» показывает состояние «история скрыта» |
| `demo-hidden-contacts` | `hide_points_address_and_contacts` → адреса/контакты скрыты |
| `demo-no-price` | `no_view_cargo_price` → цена скрыта в списке, detail и форме ставки |
| `demo-won` | завершённый аукцион, статус Winner, признак победителя в таблице ставок |
| `demo-bet-forbidden` | активный, но `can_set_bet: false` — по прямой ссылке на форму видно disabled-состояние с причиной |
| `demo-canceled-bets` | отменённые ставки с причиной отмены |
| `demo-fix-price` | FixPrice: валидна только точная цена |
| `demo-empty-bets` | empty state истории ставок |
| `demo-race` | демо 422: первая ставка «перебивается» другим участником (422 + ошибка на поле), вторая проходит |

Пройденные флоу:

1. Список: skeleton → данные, пагинация (`keepPreviousData`, без «прыжков»), счётчик найденного.
2. Фильтры: изменение → URL обновляется, page сбрасывается на 1; открытие ссылки с фильтрами гидрирует форму; мусорные search params руками в URL не ломают страницу.
3. Hover по карточке → в Network видны prefetch detail и bets.
4. Ставка (`demo-race`): 422 → красный toast + ошибка на поле; повтор с новой ценой → зелёный toast, модалка закрылась, в detail обновились цена/«Лидирую»/«Ваша ставка», список и история ставок инвалидированы.
5. Мобильная ширина (400px): карточки перестраиваются, фильтры в Drawer.
6. Ошибки в консоли отсутствуют.

### Ограничения

- OpenAPI-файл `openapi.auctions.v0.json` не был передан с заданием — контракт
  восстановлен по полям, упомянутым в ТЗ, и может расходиться с оригиналом в
  деталях (имена/вложенность). Точка правки одна: `shared/api/contracts/`.
- MSW-store живёт в памяти вкладки: перезагрузка страницы сбрасывает состояние
  к сиду (сделано намеренно — детерминированность проверки).
- Аутентификации нет: «я» — захардкоженный перевозчик `ООО «Моя Логистика»`.
- Компонентных/e2e-тестов нет — по ТЗ достаточно тестов чистой логики.

## AI

Проект выполнялся с использованием AI — подробный разбор в [AI_USAGE.md](AI_USAGE.md).
