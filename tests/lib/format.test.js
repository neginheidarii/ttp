import { describe, expect, it } from 'vitest';
import { currencySymbol, dateParts, formatDate, money } from '../../src/lib/format.js';

describe('money', () => {
  it('drops cents for whole amounts', () => {
    expect(money(50)).toBe('$50');
    expect(money(1250)).toBe('$1,250');
  });

  it('keeps cents otherwise', () => {
    expect(money(12.5)).toBe('$12.50');
  });

  it('treats invalid input as zero', () => {
    expect(money('abc')).toBe('$0');
  });
});

describe('dates', () => {
  it('never shifts date-only strings by a day', () => {
    expect(dateParts('2026-09-10')).toMatchObject({ day: 10, year: 2026 });
    expect(formatDate('2026-01-01')).toContain('2026');
  });
});

describe('currencySymbol', () => {
  it('returns the symbol for the site currency', () => {
    expect(currencySymbol()).toBe('$');
  });
});
