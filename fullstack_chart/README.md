# Fullstack Chart

HTML-приложение: график, который принимает **4 time-series последовательности** и рисует
каждую своим типом линии — `area`, `spline`, `line`, `bar`. Стиль повторяет `reference.gif`.

![reference](./reference.gif)

## Запуск

Самодостаточное приложение — **никакой сборки не нужно**. Достаточно открыть `index.html`:

```bash
open index.html          # macOS
# или просто двойной клик по файлу
```

> Нужен доступ в интернет: ECharts подключается с CDN (`echarts@5.5.0`).
> Для офлайна — скачайте `echarts.min.js` рядом и поправьте `<script src>`.

Файлы:

| Файл           | Назначение                                                        |
| -------------- | ----------------------------------------------------------------- |
| `index.html`   | приложение + публичный API `FullstackChart.init`                  |
| `data.js`      | предсгенерированные демо-данные (`window.DEMO_SERIES`, июнь 2026)  |
| `PROMPT_LOG.md`| лог промптов и принятых решений                                   |

## Как инициализировать с четырьмя последовательностями

API простой: один вызов `FullstackChart.init(domElement, { series })`.
Каждая серия — это `{ name, type, color, data }`, где `data` — массив точек `[timestamp, value]`.

> `FullstackChart` определён инлайн внутри `index.html`. Чтобы переиспользовать на другой
> странице — вынесите этот блок в отдельный `chart.js` и подключите его.

```html
<div id="chart" style="width:960px;height:460px"></div>
<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js"></script>
<!-- блок FullstackChart из index.html (или вынесенный chart.js) -->

<script>
  FullstackChart.init(document.getElementById('chart'), {
    series: [
      // 1) AREA — заливка области
      { name: 'Cost',          type: 'area',   color: '#F5E79E',
        data: [[Date.UTC(2026,5,1), 30.2], [Date.UTC(2026,5,2), 41.0], /* … */] },

      // 2) BAR — столбцы
      { name: 'CPA',           type: 'bar',    color: '#4A90E2',
        data: [[Date.UTC(2026,5,1), 0.91], [Date.UTC(2026,5,2), 1.05], /* … */] },

      // 3) SPLINE — сглаженная кривая
      { name: 'ROI confirmed', type: 'spline', color: '#1E9E1E',
        data: [[Date.UTC(2026,5,1), 305], [Date.UTC(2026,5,2), 410], /* … */] },

      // 4) LINE — прямые сегменты с квадратными маркерами
      { name: 'Conversions',   type: 'line',   color: '#CC22B8',
        data: [[Date.UTC(2026,5,1), 41], [Date.UTC(2026,5,2), 55], /* … */] },
    ],
  });
</script>
```

В демо ровно этот вызов выполняется в конце `index.html` с данными из `data.js`:

```js
FullstackChart.init(document.getElementById('chart'), { series: window.DEMO_SERIES });
```

### Контракт данных

```ts
type Point  = [timestampMs: number, value: number];
type Series = {
  name:  string;                              // подпись в тултипе
  type:  'area' | 'spline' | 'line' | 'bar';  // тип отрисовки
  color: string;                              // цвет серии (hex)
  data:  Point[];                             // точки time-series, отсортированы по времени
};
```

- `timestampMs` — Unix-время в миллисекундах (`Date.UTC(...)` или `Date.now()`).
- У **каждой серии своя ось Y** (масштабы сильно различаются: CPA ≈ 1, ROI ≈ 600) —
  это повторяет несколько осей слева в референсе.
- Тултип (`trigger: 'axis'`) показывает дату `DD.MM.YYYY` и строки `● Name: value`
  с цветным маркером каждой серии.
- Поддерживается любое число серий, не только 4 — типы те же четыре.

### Маппинг типов на ECharts

| Тип задания | ECharts                       |
| ----------- | ----------------------------- |
| `area`      | `type:'line'` + `areaStyle`   |
| `spline`    | `type:'line'` + `smooth:true` |
| `line`      | `type:'line'` (`symbol:'rect'`) |
| `bar`       | `type:'bar'`                  |

## Стек

- **ECharts 5** (Apache-2.0) — все 4 типа, мульти-оси, кастомный тултип, без лицензионных ограничений.
- Vanilla JS, без сборки — один HTML-файл.
