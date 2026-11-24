import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatMoney,
  getCurrencyDigits,
  getFormatConfig,
  getSeparators,
  isValidCurrency,
  isValidLocale,
  maskAccountNumber,
  parseMoney,
  setFormatDefaults,
} from '../src/core/format/money.js';

afterEach(() => {
  setFormatDefaults({ locale: DEFAULT_LOCALE, currency: DEFAULT_CURRENCY });
});

describe('format defaults', () => {
  it('uses es-CO and COP by default', () => {
    expect(getFormatConfig()).toEqual({ locale: 'es-CO', currency: 'COP' });
  });

  it('formats without decimals for COP', () => {
    // Intl separates the symbol with a non-breaking space.
    expect(formatMoney(1250000).replace(/\u00a0/g, ' ')).toBe('$ 1.250.000');
  });

  it('uses the currency decimal digits', () => {
    expect(getCurrencyDigits('es-CO', 'COP')).toBe(0);
    expect(getCurrencyDigits('en-US', 'USD')).toBe(2);
  });

  it('formats USD with two decimals', () => {
    expect(formatMoney(10.5, { locale: 'en-US', currency: 'USD' })).toBe('$10.50');
  });
});

describe('configuration priority', () => {
  it('applies the global configuration', () => {
    setFormatDefaults({ locale: 'en-US', currency: 'USD' });
    expect(formatMoney(1250.5)).toBe('$1,250.50');
  });

  it('lets component properties win over the global configuration', () => {
    setFormatDefaults({ locale: 'en-US', currency: 'USD' });
    expect(formatMoney(1250, { locale: 'es-CO', currency: 'COP' }).replace(/\u00a0/g, ' ')).toBe(
      '$ 1.250'
    );
  });

  it('warns and falls back for an invalid currency', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setFormatDefaults({ currency: 'XXXX' });
    expect(getFormatConfig().currency).toBe('COP');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('XXXX'));
    warn.mockRestore();
  });

  it('reports validity of locales and currencies', () => {
    expect(isValidLocale('es-CO')).toBe(true);
    expect(isValidLocale('not a locale')).toBe(false);
    expect(isValidCurrency('COP')).toBe(true);
    expect(isValidCurrency('XXXX')).toBe(false);
  });
});

describe('separators', () => {
  it('derives the es-CO separators', () => {
    expect(getSeparators('es-CO')).toMatchObject({ group: '.', decimal: ',' });
  });

  it('derives the en-US separators', () => {
    expect(getSeparators('en-US')).toMatchObject({ group: ',', decimal: '.' });
  });
});

describe('parseMoney', () => {
  it('parses a pasted value with the currency symbol', () => {
    expect(parseMoney('$ 1.250.000')).toMatchObject({ valid: true, value: '1250000' });
  });

  it('parses a value with grouping separators', () => {
    expect(parseMoney('1.250.000')).toMatchObject({ valid: true, value: '1250000' });
  });

  it('ignores letters', () => {
    expect(parseMoney('12a3')).toMatchObject({ valid: true, value: '123' });
  });

  it('rejects negative values', () => {
    expect(parseMoney('-500')).toEqual({ valid: false });
  });

  it('rejects text that is only letters', () => {
    expect(parseMoney('abc')).toEqual({ valid: false });
  });

  it('keeps the currency decimals and drops the rest', () => {
    expect(parseMoney('10.555', { locale: 'en-US', currency: 'USD' })).toMatchObject({
      value: '10.55',
    });
  });

  it('rejects foreign separators instead of guessing', () => {
    expect(parseMoney('1,250.50', { locale: 'es-CO', currency: 'COP' })).toEqual({
      valid: false,
    });
  });

  it('accepts a non-breaking space as a separator', () => {
    expect(parseMoney('1\u00a0250\u00a0000')).toMatchObject({ valid: true, value: '1250000' });
  });

  it('rejects values above the safe integer range', () => {
    expect(parseMoney('99999999999999999999')).toEqual({ valid: false });
  });

  it('returns an empty value for empty text', () => {
    const result = parseMoney('');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('');
    expect(Number.isNaN(result.numericValue)).toBe(true);
  });

  it('handles a decimal-only input for a currency with decimals', () => {
    expect(parseMoney('.50', { locale: 'en-US', currency: 'USD' })).toMatchObject({
      valid: true,
      value: '0.50',
      numericValue: 0.5,
    });
  });

  it('drops decimals for a currency without them', () => {
    expect(parseMoney('1.250,50', { locale: 'es-CO', currency: 'COP' })).toMatchObject({
      valid: true,
      value: '1250',
    });
  });
});

describe('maskAccountNumber', () => {
  it('masks a long number keeping the last four digits', () => {
    expect(maskAccountNumber('1234567890124821')).toBe('•••• 4821');
  });

  it('does not include the hidden digits', () => {
    const masked = maskAccountNumber('1234567890124821');
    expect(masked).not.toContain('1234567890');
    expect(masked).toBe('•••• 4821');
  });

  it('masks every digit of a short number', () => {
    expect(maskAccountNumber('123')).toBe('••••');
    expect(maskAccountNumber('1234')).toBe('••••');
  });

  it('returns an empty string for an empty number', () => {
    expect(maskAccountNumber('')).toBe('');
    expect(maskAccountNumber(undefined)).toBe('');
  });

  it('ignores non-digit characters before masking', () => {
    expect(maskAccountNumber('1234-5678-9012-4821')).toBe('•••• 4821');
  });
});

describe('formatMoney edge cases', () => {
  it('returns an empty string for a non-numeric value', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(formatMoney('abc')).toBe('');
    warn.mockRestore();
  });

  it('keeps the minus sign for negative amounts', () => {
    expect(formatMoney(-150000)).toContain('-');
  });

  it('supports signDisplay', () => {
    expect(formatMoney(120000, { signDisplay: 'always' })).toContain('+');
  });
});
