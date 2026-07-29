/**
 * Нормализация значения Mantine NumberInput.
 * onChange отдаёт number | string: строка приходит для пустого/незавершённого
 * ввода И для чисел больше Number.MAX_SAFE_INTEGER. Если строку превращать в
 * undefined, контролируемое поле сбрасывается прямо во время набора —
 * поэтому числовые строки честно парсим.
 */
export function parseNumberInputValue(value: number | string): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  const normalized = value.replace(/[\s  ]/g, '').replace(',', '.');
  if (normalized === '' || normalized === '-') return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}
