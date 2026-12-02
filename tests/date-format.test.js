import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  dayKey,
  formatDate,
  formatSignedMoney,
  formatTime,
  groupLabel,
  isCalendarDate,
  setClock,
} from '../src/core/format/date.js';
import { formatMoney } from '../src/core/format/money.js';

afterEach(() => {
  setClock();
});

describe('isCalendarDate', () => {
  it('detects YYYY-MM-DD strings', () => {
    expect(isCalendarDate('2026-03-03')).toBe(true);
    expect(isCalendarDate('2026-03-03T10:00:00Z')).toBe(false);
  });
});

describe('formatDate: calendar dates', () => {
  it('formats a calendar date in the long es-CO format', () => {
    expect(formatDate('2026-03-03')).toContain('3 de marzo');
  });

  it('never shifts the day, regardless of the browser time zone', () => {
    // The test process runs in the runner time zone; a UTC-based calendar date
    // must still show the 3rd.
    expect(formatDate('2026-03-03')).toContain('3');
    expect(formatDate('2026-03-01')).toContain('1');
  });

  it('uses the locale of the consumer', () => {
    expect(formatDate('2026-03-03', { locale: 'en-US' })).toContain('March');
  });

  it('returns an empty string and warns for an invalid date', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(formatDate('no-es-fecha')).toBe('');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('rejects impossible calendar dates', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(formatDate('2026-02-31')).toBe('');
    warn.mockRestore();
  });
});

describe('formatDate: dates with time', () => {
  it('converts to the requested time zone', () => {
    const date = formatDate('2026-03-04T03:30:00Z', { timeZone: 'America/Bogota' });
    expect(date).toContain('3 de marzo');
  });

  it('formats the time in the requested time zone', () => {
    const time = formatTime('2026-03-04T03:30:00Z', {
      locale: 'en-US',
      timeZone: 'America/Bogota',
    });
    expect(time).toMatch(/10:30|22:30/);
  });
});

describe('dayKey', () => {
  it('keeps the calendar day', () => {
    expect(dayKey('2026-03-03')).toBe('2026-03-03');
  });

  it('uses the requested time zone for dates with time', () => {
    expect(dayKey('2026-03-04T03:30:00Z', { timeZone: 'America/Bogota' })).toBe('2026-03-03');
  });

  it('uses the browser time zone when none is requested', () => {
    expect(dayKey('2026-03-04T03:30:00Z')).toMatch(/^2026-03-0[34]$/);
  });
});

describe('groupLabel', () => {
  it('labels today', () => {
    setClock(() => new Date('2026-03-03T15:00:00Z'));
    expect(groupLabel('2026-03-03')).toBe('Hoy');
  });

  it('labels yesterday', () => {
    setClock(() => new Date('2026-03-03T15:00:00Z'));
    expect(groupLabel('2026-03-02')).toBe('Ayer');
  });

  it('uses the long date for older days', () => {
    setClock(() => new Date('2026-03-03T15:00:00Z'));
    expect(groupLabel('2026-02-10')).toContain('10 de febrero');
  });

  it('labels today in English', () => {
    setClock(() => new Date('2026-03-03T15:00:00Z'));
    expect(groupLabel('2026-03-03', { locale: 'en-US' })).toBe('Today');
  });

  it('returns an empty string for an invalid date', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(groupLabel('no-es-fecha')).toBe('');
    warn.mockRestore();
  });
});

describe('formatSignedMoney', () => {
  it('shows a plus sign for income', () => {
    const text = formatSignedMoney(120000).replace(/\u00a0/g, ' ');
    expect(text).toContain('+');
    expect(text).toContain('120.000');
  });

  it('shows a minus sign for expenses', () => {
    const text = formatSignedMoney(-85000).replace(/\u00a0/g, ' ');
    expect(text).toMatch(/[-−]/);
    expect(text).toContain('85.000');
  });

  it('keeps the previous formatMoney behaviour without signDisplay', () => {
    expect(formatMoney(120000)).not.toContain('+');
  });
});
