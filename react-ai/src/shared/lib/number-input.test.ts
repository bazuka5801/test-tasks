import { describe, expect, it } from 'vitest';
import { parseNumberInputValue } from './number-input';

describe('parseNumberInputValue', () => {
  it('числа проходят как есть', () => {
    expect(parseNumberInputValue(150000)).toBe(150000);
    expect(parseNumberInputValue(0)).toBe(0);
  });

  it('пустой и незавершённый ввод -> undefined', () => {
    expect(parseNumberInputValue('')).toBeUndefined();
    expect(parseNumberInputValue('-')).toBeUndefined();
  });

  it('строки с разделителями тысяч парсятся (в т.ч. NBSP)', () => {
    expect(parseNumberInputValue('123 456 789')).toBe(123456789);
    expect(parseNumberInputValue('1 234')).toBe(1234);
  });

  it('число больше MAX_SAFE_INTEGER (Mantine отдаёт строкой) не теряется', () => {
    const result = parseNumberInputValue('123456789000000000000');
    expect(result).toBeDefined();
    expect(result).toBeGreaterThan(Number.MAX_SAFE_INTEGER);
  });

  it('мусор -> undefined', () => {
    expect(parseNumberInputValue('abc')).toBeUndefined();
  });
});
