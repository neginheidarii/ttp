import { describe, expect, it } from 'vitest';
import { clean, isEmail } from '../../src/lib/validate.js';

describe('isEmail', () => {
  it.each(['name@example.com', '  first.last+tag@sub.domain.org  '])('accepts %s', (value) => {
    expect(isEmail(value)).toBe(true);
  });

  it.each(['', 'name', 'name@', 'name@domain', 'a b@c.com', null, undefined])('rejects %s', (value) => {
    expect(isEmail(value)).toBe(false);
  });
});

describe('clean', () => {
  it('trims and limits length', () => {
    expect(clean('  hello  ')).toBe('hello');
    expect(clean('abcdef', 3)).toBe('abc');
  });

  it('turns empty values into an empty string', () => {
    expect(clean(null)).toBe('');
    expect(clean(undefined)).toBe('');
  });
});
