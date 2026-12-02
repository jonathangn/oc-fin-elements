import { css, html, nothing } from 'lit';
import { FinInput } from '../fin-input/fin-input.js';
import {
  formatMoney,
  getCurrencyDigits,
  getFormatConfig,
  getSeparators,
  parseMoney,
} from '../../core/format/money.js';
import { catalog } from './messages.js';

/**
 * @summary Money input that formats while typing and keeps a raw decimal value.
 *
 * Extends `fin-input`: the displayed value is formatted with `Intl` for the
 * configured locale and currency, while `value` stays an unformatted decimal
 * string (`"1250000"`).
 *
 * @customElement fin-amount-input
 *
 * @property {string} label - Visible label, also the accessible name.
 * @property {string} hint - Helper text.
 * @property {string} error - Error assigned by the consumer; wins over validation.
 * @property {boolean} required - Requires a value.
 * @property {boolean} disabled - Disables the control.
 * @property {string} name - Name used when submitting a form.
 * @property {string} value - Decimal string without formatting.
 * @property {string} currency - ISO currency code. Default: `COP`.
 * @property {string} locale - Formatting locale. Default: `es-CO`.
 * @property {string|number} min - Minimum allowed amount.
 * @property {string|number} max - Maximum allowed amount.
 * @property {number|null} valueAsNumber - Current value as a number, read-only.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot label - Label content when `label` is not set.
 * @slot hint - Hint content when `hint` is not set.
 * @slot error - Extra error content.
 *
 * @csspart label - The label element.
 * @csspart field - The field wrapper.
 * @csspart input - The native input.
 * @csspart hint - The hint element.
 * @csspart error - The error element.
 * @csspart currency - The visual currency prefix.
 *
 * @fires fin-input - On every value change, with `detail.value` and `detail.numericValue`.
 * @fires fin-change - On blur, with `detail.value` and `detail.numericValue`.
 */
export class FinAmountInput extends FinInput {
  static properties = {
    currency: { type: String, reflect: true },
    locale: { type: String, reflect: true },
    min: { type: String },
    max: { type: String },
  };

  static styles = [
    ...FinInput.styles,
    css`
      .currency-prefix {
        flex: none;
        color: var(--fin-color-text-subtle);
        font-weight: var(--fin-font-weight-medium);
      }

      input {
        font-variant-numeric: tabular-nums;
      }
    `,
  ];

  constructor() {
    super();
    /** @type {string|undefined} */
    this.currency = undefined;
    /** @type {string|undefined} */
    this.locale = undefined;
    /** @type {string|undefined} */
    this.min = undefined;
    /** @type {string|undefined} */
    this.max = undefined;
    this.i18n.catalog = catalog;
    this.i18n.component = 'fin-amount-input';
  }

  /**
   * Effective locale and currency for this field.
   *
   * @returns {{locale: string, currency: string}}
   */
  get formatConfig() {
    return getFormatConfig({ locale: this.locale, currency: this.currency });
  }

  /**
   * Visual currency symbol for the prefix.
   *
   * @returns {string}
   */
  get currencySymbol() {
    const { locale, currency } = this.formatConfig;
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).formatToParts(0);
    return parts.find((part) => part.type === 'currency')?.value ?? currency;
  }

  /**
   * Localized currency name for assistive technology.
   *
   * @returns {string}
   */
  get currencyName() {
    const { locale, currency } = this.formatConfig;
    try {
      const names = new Intl.DisplayNames([locale], { type: 'currency' });
      return names.of(currency) ?? currency;
    } catch {
      return currency;
    }
  }

  /**
   * Current value as a number, or null when empty or invalid.
   *
   * @returns {number|null}
   */
  get valueAsNumber() {
    if (!this.value) {
      return null;
    }
    const numeric = Number(this.value);
    return Number.isFinite(numeric) ? numeric : null;
  }

  /**
   * Formats the raw value for display.
   *
   * @param {string} raw
   * @returns {string}
   */
  formatValue(raw) {
    if (raw === '' || raw === undefined || raw === null) {
      return '';
    }
    const { locale, currency } = this.formatConfig;
    const digits = getCurrencyDigits(locale, currency);
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) {
      return '';
    }
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits,
    }).format(numeric);
  }

  /**
   * Converts the displayed text back to a decimal string.
   *
   * @param {string} displayed
   * @returns {string}
   */
  parseValue(displayed) {
    const result = parseMoney(displayed, this.formatConfig);
    return result.valid ? result.value : '';
  }

  /**
   * Converts `min`/`max` into numbers.
   *
   * @returns {{min: number|null, max: number|null}}
   */
  get limits() {
    const toNumber = (value) => {
      if (value === undefined || value === null || value === '') {
        return null;
      }
      const parsed = parseMoney(String(value), this.formatConfig);
      if (parsed.valid) {
        return Number.isNaN(parsed.numericValue) ? null : parsed.numericValue;
      }
      const numeric = Number(value);
      return Number.isFinite(numeric) ? numeric : null;
    };
    return { min: toNumber(this.min), max: toNumber(this.max) };
  }

  /**
   * Validates the amount and updates form validity and the internal message.
   */
  validate() {
    const { locale, currency } = this.formatConfig;
    const raw = this.value ?? '';
    const numeric = raw === '' ? null : Number(raw);
    const { min, max } = this.limits;

    let flags = {};
    let message = '';

    if (raw === '' || numeric === null || !Number.isFinite(numeric)) {
      if (this.required && raw === '') {
        flags = { valueMissing: true };
        message = this.i18n.t('error-required');
      } else if (raw !== '' && (numeric === null || !Number.isFinite(numeric))) {
        flags = { badInput: true };
        message = this.i18n.t('invalid');
      }
    } else if (numeric <= 0) {
      flags = { customError: true };
      message = this.i18n.t('error-positive');
    } else if (min !== null && numeric < min) {
      flags = { rangeUnderflow: true };
      message = this.i18n.t('error-min', { min: formatMoney(min, { locale, currency }) });
    } else if (max !== null && numeric > max) {
      flags = { rangeOverflow: true };
      message = this.i18n.t('error-max', { max: formatMoney(max, { locale, currency }) });
    }

    this.setInternalError(this.touched && message ? message : null);
    this.setFormValue(raw, flags, message);
  }

  /**
   * Emits `fin-input` with both the raw string and the numeric value.
   *
   * @param {string} value
   */
  emitInput(value) {
    this.dispatchEvent(
      new CustomEvent('fin-input', {
        detail: { value, numericValue: this.toNumeric(value) },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Emits `fin-change` with both the raw string and the numeric value.
   *
   * @param {string} value
   */
  emitChange(value) {
    this.dispatchEvent(
      new CustomEvent('fin-change', {
        detail: { value, numericValue: this.toNumeric(value) },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Converts a raw value into a number or null.
   *
   * @param {string} value
   * @returns {number|null}
   */
  toNumeric(value) {
    if (!value) {
      return null;
    }
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }

  /**
   * Handles typing: filters characters, stores the raw value and restores the
   * caret next to the digits the user just wrote.
   *
   * @param {InputEvent} event
   */
  handleInput(event) {
    const input = /** @type {HTMLInputElement} */ (event.target);
    // With deletion the caret may already have moved past the removed digit, so
    // count from the raw value the user produced, not from the formatted one.
    const rawValue = input.value;
    const caret = input.selectionStart ?? rawValue.length;
    const significantBeforeCaret = this.countSignificant(rawValue.slice(0, caret));

    const parsed = parseMoney(input.value, this.formatConfig);
    this.value = parsed.valid ? parsed.value : this.value;

    // The caret is restored after the update that rewrites the formatted text.
    this._pendingCaret = significantBeforeCaret;

    this.validate();
    this.emitInput(this.value);
  }

  /**
   * Counts digits and decimal separators in a string.
   *
   * @param {string} text
   * @returns {number}
   */
  countSignificant(text) {
    const { decimal } = getSeparators(this.formatConfig.locale);
    let count = 0;
    for (const char of text) {
      if (char >= '0' && char <= '9') {
        count += 1;
      } else if (char === decimal) {
        count += 1;
      }
    }
    return count;
  }

  /**
   * Finds the string index that leaves `count` significant characters to its left.
   *
   * @param {number} count
   * @param {string} text
   * @returns {number}
   */
  positionForSignificant(count, text) {
    const { group, decimal } = getSeparators(this.formatConfig.locale);
    if (count === 0) {
      return 0;
    }
    let seen = 0;
    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      const significant = (char >= '0' && char <= '9') || char === decimal;
      if (significant) {
        seen += 1;
        if (seen === count) {
          return index + 1;
        }
      } else if (char !== group) {
        // Symbols and spaces do not count.
        continue;
      }
    }
    return text.length;
  }

  /**
   * Restores the caret after the formatted value is painted.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (this._pendingCaret === undefined) {
      return;
    }
    const control = /** @type {HTMLInputElement|null} */ (this.controlElement);
    if (control) {
      const position = this.positionForSignificant(this._pendingCaret, control.value);
      control.setSelectionRange(position, position);
    }
    this._pendingCaret = undefined;
  }

  /**
   * Describes the field with the localized currency name.
   *
   * @returns {string[]}
   */
  extraDescribedBy() {
    // Must not call fieldIds: it is this hook's caller.
    return [`${this._uid}-control-currency`];
  }

  /**
   * Renders the amount control with the currency prefix.
   *
   * @param {ReturnType<FinInput['fieldIds']>} ids
   * @returns {import('lit').TemplateResult}
   */
  renderControl(ids) {
    const { currency } = this.formatConfig;
    const digits = getCurrencyDigits(this.formatConfig.locale, currency);
    return html`
      <div
        class="control-wrapper"
        part="control"
        ?data-invalid=${this.hasError}
        ?data-disabled=${this.disabled}
      >
        <span class="currency-prefix" part="currency" aria-hidden="true">
          ${this.currencySymbol}
        </span>
        <input
          id=${ids.control}
          part="input"
          type="text"
          inputmode=${digits > 0 ? 'decimal' : 'numeric'}
          autocomplete="off"
          .value=${this.formatValue(this.value ?? '')}
          placeholder=${this.placeholder ?? nothing}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @blur=${this.handleBlur}
        />
        <span class="visually-hidden" id="${ids.control}-currency"> ${this.currencyName} </span>
      </div>
    `;
  }

  /**
   * Adds the currency name to the describedby list.
   *
   * @returns {Record<string, string|null>}
   */
  get controlAria() {
    const base = super.controlAria;
    const currencyId = `${this.fieldIds.control}-currency`;
    const describedby = [base['aria-describedby'], currencyId].filter(Boolean).join(' ');
    return { ...base, 'aria-describedby': describedby || null };
  }
}

if (!customElements.get('fin-amount-input')) {
  customElements.define('fin-amount-input', FinAmountInput);
}
