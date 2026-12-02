/**
 * Date formatting and day grouping.
 *
 * Calendar dates (`YYYY-MM-DD`) are treated as dates, not instants: they are
 * built with `Date.UTC` and formatted with `timeZone: 'UTC'`, so the shown day
 * never shifts with the browser time zone. Dates with a time and offset are
 * converted to the requested time zone (or the browser one) before reading the
 * day.
 *
 * "Today" comes from a replaceable clock so tests are deterministic.
 */

import { DEFAULT_LOCALE } from './money.js';
import { formatMoney } from './money.js';

/** @type {() => Date} */
let now = () => new Date();

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Reports whether development-only warnings are enabled.
 *
 * @returns {boolean}
 */
function isDev() {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
}

/**
 * Replaces the clock used to compute "today". Pass nothing to restore it.
 *
 * @param {(() => Date)|null} [clock]
 */
export function setClock(clock) {
  now = typeof clock === 'function' ? clock : () => new Date();
}

/**
 * Returns the current date from the configured clock.
 *
 * @returns {Date}
 */
export function getNow() {
  return now();
}

/**
 * Parses an input into a `Date`, or `null` when it is not interpretable.
 *
 * A `YYYY-MM-DD` value becomes a UTC midnight date; anything else goes through
 * `Date.parse`.
 *
 * @param {string|Date} value
 * @returns {Date|null}
 */
function toDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const calendar = CALENDAR_DATE.exec(value.trim());
  if (calendar) {
    const [, year, month, day] = calendar;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    // Reject impossible dates such as 2026-02-31.
    if (
      date.getUTCFullYear() !== Number(year) ||
      date.getUTCMonth() !== Number(month) - 1 ||
      date.getUTCDate() !== Number(day)
    ) {
      return null;
    }
    return date;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Returns whether a value is a calendar date without time.
 *
 * @param {string|Date} value
 * @returns {boolean}
 */
export function isCalendarDate(value) {
  return typeof value === 'string' && CALENDAR_DATE.test(value.trim());
}

/**
 * Formats a date in the long format of the locale.
 *
 * @param {string|Date} value Date to format.
 * @param {{locale?: string, timeZone?: string}} [options]
 * @returns {string} Formatted date, or an empty string when not interpretable.
 */
export function formatDate(value, options = {}) {
  const locale = options.locale ?? DEFAULT_LOCALE;
  const date = toDate(value);
  if (!date) {
    if (isDev()) {
      console.warn(`[fin-elements] Cannot format "${value}" as a date.`);
    }
    return '';
  }

  const calendar = isCalendarDate(value);
  const timeZone = calendar ? 'UTC' : (options.timeZone ?? undefined);

  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'long',
      ...(timeZone ? { timeZone } : {}),
    }).format(date);
  } catch {
    if (isDev()) {
      console.warn(`[fin-elements] Invalid time zone "${options.timeZone}".`);
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date);
  }
}

/**
 * Formats the time of a date that includes an offset.
 *
 * @param {string|Date} value
 * @param {{locale?: string, timeZone?: string}} [options]
 * @returns {string} Formatted time, or an empty string when not interpretable.
 */
export function formatTime(value, options = {}) {
  const locale = options.locale ?? DEFAULT_LOCALE;
  const date = toDate(value);
  if (!date) {
    if (isDev()) {
      console.warn(`[fin-elements] Cannot format "${value}" as a time.`);
    }
    return '';
  }
  const timeZone = isCalendarDate(value) ? 'UTC' : (options.timeZone ?? undefined);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeStyle: 'short',
      ...(timeZone ? { timeZone } : {}),
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(date);
  }
}

/**
 * Returns a stable `YYYY-MM-DD` key for the day a date falls on.
 *
 * Calendar dates keep their day. Dates with a time use the requested time zone,
 * or the browser one.
 *
 * @param {string|Date} value
 * @param {{timeZone?: string}} [options]
 * @returns {string} Day key, or an empty string when not interpretable.
 */
export function dayKey(value, options = {}) {
  const date = toDate(value);
  if (!date) {
    if (isDev()) {
      console.warn(`[fin-elements] Cannot compute a day key for "${value}".`);
    }
    return '';
  }

  if (isCalendarDate(value)) {
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  }

  const timeZone = options.timeZone;
  if (!timeZone) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const read = (type) => parts.find((part) => part.type === type)?.value ?? '';
    return `${read('year')}-${read('month')}-${read('day')}`;
  } catch {
    if (isDev()) {
      console.warn(`[fin-elements] Invalid time zone "${timeZone}".`);
    }
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}

/**
 * Zero-pads a number to two digits.
 *
 * @param {number} value
 * @returns {string}
 */
function pad(value) {
  return String(value).padStart(2, '0');
}

/**
 * Difference in whole days between two day keys.
 *
 * @param {string} from Earlier key.
 * @param {string} to Later key.
 * @returns {number}
 */
function daysBetween(from, to) {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86400000);
}

/**
 * Builds the group label for a day: "Hoy", "Ayer" or the long date.
 *
 * @param {string|Date} value Day to label.
 * @param {{locale?: string, timeZone?: string}} [options]
 * @returns {string} Group label, or an empty string when not interpretable.
 */
export function groupLabel(value, options = {}) {
  const locale = options.locale ?? DEFAULT_LOCALE;
  const key = dayKey(value, options);
  if (!key) {
    return '';
  }

  const todayKey = dayKey(getNow(), { timeZone: options.timeZone });
  if (!todayKey) {
    return formatDate(value, options);
  }

  const difference = daysBetween(key, todayKey);
  if (difference === 0 || difference === 1) {
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const text = relative.format(-difference, 'day');
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  }

  return formatDate(value, options);
}

/**
 * Formats a signed money amount for a transaction row.
 *
 * @param {string|number} value Amount, negative for expenses.
 * @param {{locale?: string, currency?: string}} [options]
 * @returns {string}
 */
export function formatSignedMoney(value, options = {}) {
  return formatMoney(value, { ...options, signDisplay: 'exceptZero' });
}
