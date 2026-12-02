/**
 * Money formatting, parsing and account masking.
 *
 * Everything is derived from `Intl`, so separators, symbol and decimal digits
 * follow the requested locale and currency without local tables. Amounts keep a
 * normalized decimal string internally (`"1250000.5"`) and are converted to a
 * number only for comparisons and event details.
 */

export const DEFAULT_LOCALE = 'es-CO';
export const DEFAULT_CURRENCY = 'COP';

/**
 * Result returned when a value cannot be interpreted as an amount.
 *
 * @type {{valid: false}}
 */
export const INVALID = Object.freeze({ valid: false });

/** @type {{locale: string, currency: string}} */
const globalConfig = {
  locale: DEFAULT_LOCALE,
  currency: DEFAULT_CURRENCY,
};

/** @type {Map<string, Intl.NumberFormat>} */
const formatterCache = new Map();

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
 * Checks that a locale is a valid BCP 47 tag for `Intl`.
 *
 * @param {string} locale
 * @returns {boolean}
 */
export function isValidLocale(locale) {
  if (!locale || typeof locale !== 'string') {
    return false;
  }
  try {
    return Intl.NumberFormat.supportedLocalesOf(locale).length > 0;
  } catch {
    return false;
  }
}

/**
 * Checks that a currency code is valid for `Intl`.
 *
 * @param {string} currency
 * @returns {boolean}
 */
export function isValidCurrency(currency) {
  if (!currency || typeof currency !== 'string' || !/^[A-Za-z]{3}$/.test(currency)) {
    return false;
  }
  try {
    new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Sets the global defaults used when a component does not override them.
 * Invalid values fall back to the library defaults with a development warning.
 *
 * @param {{locale?: string, currency?: string}} config
 * @returns {{locale: string, currency: string}} The effective configuration.
 */
export function setFormatDefaults({ locale, currency } = {}) {
  if (locale !== undefined) {
    if (isValidLocale(locale)) {
      globalConfig.locale = locale;
    } else if (isDev()) {
      console.warn(`[fin-elements] Invalid locale "${locale}", using ${DEFAULT_LOCALE}.`);
    }
  }
  if (currency !== undefined) {
    if (isValidCurrency(currency)) {
      globalConfig.currency = currency.toUpperCase();
    } else if (isDev()) {
      console.warn(`[fin-elements] Invalid currency "${currency}", using ${DEFAULT_CURRENCY}.`);
    }
  }
  formatterCache.clear();
  return { ...globalConfig };
}

/**
 * Resolves the effective locale and currency.
 * Priority: component options, global configuration, library defaults.
 *
 * @param {{locale?: string, currency?: string}} [options]
 * @returns {{locale: string, currency: string}} Effective configuration.
 */
export function getFormatConfig(options = {}) {
  let locale = options.locale ?? globalConfig.locale;
  let currency = options.currency ?? globalConfig.currency;

  if (!isValidLocale(locale)) {
    if (isDev()) {
      console.warn(`[fin-elements] Invalid locale "${locale}", using ${DEFAULT_LOCALE}.`);
    }
    locale = DEFAULT_LOCALE;
  }
  if (!isValidCurrency(currency)) {
    if (isDev()) {
      console.warn(`[fin-elements] Invalid currency "${currency}", using ${DEFAULT_CURRENCY}.`);
    }
    currency = DEFAULT_CURRENCY;
  }
  return { locale, currency: currency.toUpperCase() };
}

/**
 * Returns a cached formatter for a locale and currency pair.
 *
 * @param {string} locale
 * @param {string} currency
 * @param {object} [options] Extra `Intl.NumberFormat` options.
 * @returns {Intl.NumberFormat}
 */
function getFormatter(locale, currency, options = {}) {
  const key = `${locale}|${currency}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      ...options,
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/**
 * Returns the number of fraction digits `Intl` uses for a currency.
 *
 * @param {string} locale
 * @param {string} currency
 * @returns {number}
 */
export function getCurrencyDigits(locale, currency) {
  return getFormatter(locale, currency).resolvedOptions().maximumFractionDigits;
}

/**
 * Returns the locale separators used for grouping and decimals.
 *
 * @param {string} locale
 * @returns {{group: string, decimal: string, minusSign: string}}
 */
export function getSeparators(locale) {
  // A currency without decimals (COP) emits no decimal part, so the separators
  // come from the plain decimal format of the same locale.
  const parts = new Intl.NumberFormat(locale).formatToParts(-1234.5);
  const find = (type, fallback) => parts.find((part) => part.type === type)?.value ?? fallback;
  return {
    group: find('group', ','),
    decimal: find('decimal', '.'),
    minusSign: find('minusSign', '-'),
  };
}

/**
 * Formats an amount as currency text.
 *
 * @param {string|number} value Amount, as a decimal string or a number.
 * @param {{locale?: string, currency?: string, signDisplay?: 'auto'|'always'|'never'|'exceptZero'}} [options]
 * @returns {string} Formatted amount, or an empty string when the value is not a finite number.
 */
export function formatMoney(value, options = {}) {
  const { locale, currency } = getFormatConfig(options);
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    if (isDev()) {
      console.warn(`[fin-elements] Cannot format "${value}" as money.`);
    }
    return '';
  }
  const formatOptions = {};
  if (options.signDisplay) {
    formatOptions.signDisplay = options.signDisplay;
  }
  return getFormatter(locale, currency, formatOptions).format(numeric);
}

/**
 * Interprets text written or pasted into an amount field.
 *
 * Accepts the currency symbol, spaces (including NBSP), the locale grouping
 * separator and its decimal separator. Letters, other separators and negative
 * values are rejected instead of guessed.
 *
 * @param {string} text
 * @param {{locale?: string, currency?: string}} [options]
 * @returns {{valid: true, value: string, numericValue: number}|{valid: false}}
 */
export function parseMoney(text, options = {}) {
  if (typeof text !== 'string') {
    return INVALID;
  }
  const { locale, currency } = getFormatConfig(options);
  const { group, decimal } = getSeparators(locale);
  const digits = getCurrencyDigits(locale, currency);

  let cleaned = text
    .replace(/\u00a0|\u202f/g, ' ')
    .replace(/\s/g, '')
    .trim();

  if (cleaned === '') {
    return { valid: true, value: '', numericValue: Number.NaN };
  }

  if (/[-\u2212]/.test(text)) {
    return INVALID;
  }

  // Keep only digits and the locale separators; letters and symbols are dropped.
  const allowed = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', decimal]);
  if (group.length === 1) {
    allowed.add(group);
  }
  let kept = '';
  for (const char of cleaned) {
    if (allowed.has(char)) {
      kept += char;
    }
  }
  cleaned = kept;

  if (cleaned === '') {
    return INVALID;
  }

  const decimalParts = cleaned.split(decimal);
  if (decimalParts.length > 2) {
    return INVALID;
  }

  const integerPart = decimalParts[0].split(group).join('');
  const fractionPart = decimalParts[1];

  if (!/^\d*$/.test(integerPart)) {
    return INVALID;
  }
  if (fractionPart !== undefined && !/^\d*$/.test(fractionPart)) {
    return INVALID;
  }

  if (integerPart === '' && (fractionPart === undefined || fractionPart === '')) {
    return { valid: true, value: '', numericValue: Number.NaN };
  }

  const integer = integerPart === '' ? '0' : integerPart;
  const fraction = (fractionPart ?? '').slice(0, digits);
  const normalized = digits > 0 && fraction ? `${integer}.${fraction}` : integer;

  const numericValue = Number(normalized);
  if (!Number.isFinite(numericValue)) {
    return INVALID;
  }
  if (numericValue > Number.MAX_SAFE_INTEGER) {
    return INVALID;
  }

  return { valid: true, value: normalized, numericValue };
}

/**
 * Masks an account number, showing only the last four digits.
 * A number shorter than five digits is fully masked.
 *
 * @param {string|null|undefined} number
 * @param {string} [mask] Pattern used for the hidden digits.
 * @returns {string} Masked number, e.g. `•••• 4821`.
 */
export function maskAccountNumber(number, mask = '••••') {
  const digits = String(number ?? '').replace(/\D/g, '');
  if (digits.length === 0) {
    return '';
  }
  if (digits.length < 5) {
    return mask;
  }
  return `${mask} ${digits.slice(-4)}`;
}
