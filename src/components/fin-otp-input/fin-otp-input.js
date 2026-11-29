import { LitElement, css, html } from 'lit';
import { FinFieldMixin, fieldStyles } from '../../core/field/fin-field-mixin.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { catalog } from './messages.js';

const MIN_LENGTH = 4;
const MAX_LENGTH = 8;
const DEFAULT_LENGTH = 6;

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
 * Keeps only the decimal digits of a string.
 *
 * @param {unknown} text
 * @returns {string}
 */
function digitsOnly(text) {
  return String(text ?? '').replace(/\D/g, '');
}

/**
 * @summary One-time-code field with a single native input and visual boxes.
 *
 * The control is one `<input>` with `autocomplete="one-time-code"`, so SMS
 * autofill, paste and assistive technologies behave as with any other field.
 * The boxes are a visual layer marked `aria-hidden`: the field is announced
 * once, with its label and a digit count, not as one field per digit.
 *
 * @customElement fin-otp-input
 *
 * @property {string} label - Visible label, also the accessible name.
 * @property {string} hint - Helper text, referenced with `aria-describedby`.
 * @property {string} error - Error text set by the consumer; wins over validation.
 * @property {boolean} required - Marks the field as required.
 * @property {boolean} disabled - Disables the control.
 * @property {boolean} readonly - Makes the control read-only.
 * @property {string} name - Name used when submitting a form.
 * @property {string} value - Current code, digits only.
 * @property {number} length - Number of digits, from 4 to 8. Default: `6`.
 * @property {boolean} masked - Shows dots and hides the digits. Default: `false`.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot label - Label content when `label` is not set.
 * @slot hint - Hint content when `hint` is not set.
 * @slot error - Extra error content.
 *
 * @csspart label - The label element.
 * @csspart boxes - The row of boxes.
 * @csspart box - One box.
 * @csspart hint - The hint element.
 * @csspart error - The error element.
 *
 * @fires fin-input - On every value change, with `detail.value`.
 * @fires fin-change - On blur, with `detail.value`.
 * @fires fin-complete - Once per transition to a full code, with `detail.value`.
 */
export class FinOtpInput extends FinFieldMixin(LitElement) {
  static properties = {
    length: { type: Number },
    masked: { type: Boolean, reflect: true },
  };

  static styles = [
    fieldStyles,
    css`
      :host {
        display: block;
      }

      .boxes-wrapper {
        position: relative;
        min-width: 0;
      }

      .boxes {
        display: flex;
        gap: var(--fin-spacing-sm);
        min-width: 0;
      }

      .box {
        display: flex;
        flex: 1 1 0;
        align-items: center;
        justify-content: center;
        min-width: 2.75rem;
        min-height: 2.75rem;
        border: var(--fin-border-width-sm) solid var(--fin-color-border);
        border-radius: var(--fin-border-radius-md);
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        font-family: var(--fin-font-family-mono, monospace);
        font-size: var(--fin-font-size-lg);
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }

      .box[data-filled] {
        font-weight: var(--fin-font-weight-semibold);
      }

      .box[data-active] {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
        border-color: var(--fin-color-border-focus);
      }

      .boxes[data-invalid] .box {
        border-width: var(--fin-border-width-md);
        border-style: dashed;
        border-color: var(--fin-color-error-border);
      }

      .boxes[data-disabled] .box {
        background-color: var(--fin-color-disabled-surface);
        border-color: var(--fin-color-disabled-border);
        color: var(--fin-color-disabled-text);
      }

      .control {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: transparent;
        font-size: 1rem;
        opacity: 0;
        cursor: text;
      }

      .control:disabled {
        cursor: not-allowed;
      }

      @media (prefers-reduced-motion: no-preference) {
        .box {
          transition: border-color 120ms ease-in-out;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.length = DEFAULT_LENGTH;
    this.masked = false;
    /** @private */
    this._focused = false;
    /** @private */
    this._selectionStart = null;
    /** @private */
    this._wasComplete = false;
    this.i18n = new FinMessages(this, {
      component: 'fin-otp-input',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Number of boxes, after normalizing `length`.
   *
   * @returns {number}
   */
  get digitCount() {
    const raw = Number(this.length);
    if (!Number.isFinite(raw)) {
      return DEFAULT_LENGTH;
    }
    return Math.min(Math.max(Math.round(raw), MIN_LENGTH), MAX_LENGTH);
  }

  /**
   * Index of the box that receives the next digit, or `-1` without focus.
   *
   * @returns {number}
   */
  get activeIndex() {
    const count = this.digitCount;
    if (!this._focused) {
      return -1;
    }
    const length = (this.value ?? '').length;
    if (length >= count) {
      return count - 1;
    }
    const caret = this._selectionStart ?? length;
    return Math.min(Math.max(caret, 0), count - 1);
  }

  /**
   * Description of the progress, announced as part of `aria-describedby`.
   *
   * @returns {string}
   */
  get digitCountText() {
    return this.i18n.t('digit-count', {
      count: (this.value ?? '').length,
      length: this.digitCount,
    });
  }

  /**
   * Adds the digit-count description to the field's described-by ids.
   *
   * @returns {string[]}
   */
  extraDescribedBy() {
    return [`${this._uid}-count`];
  }

  /**
   * Focuses the internal input.
   *
   * @param {FocusOptions} [options]
   */
  focus(options) {
    const control = this.controlElement;
    if (control) {
      control.focus(options);
      return;
    }
    super.focus(options);
  }

  /**
   * Empties the code, clears the own error state and returns focus to the field.
   */
  clear() {
    this.value = '';
    this._wasComplete = false;
    this._selectionStart = 0;
    this.setInternalError(null);
    this.validate();
    this.updateComplete.then(() => this.focus());
  }

  /**
   * Validates the code length and updates form validity.
   */
  validate() {
    const count = this.digitCount;
    const value = this.value ?? '';
    const incomplete = value.length < count;
    let flags = {};
    let message = '';

    if (this.required && incomplete) {
      flags = value === '' ? { valueMissing: true } : { customError: true };
      message = this.i18n.t('error-incomplete', { length: count });
    }

    this.setInternalError(this.touched ? message : null);
    this.setFormValue(value, flags, message);
  }

  /**
   * Stores a sanitized value and emits the completion event on transitions.
   *
   * @param {string} raw Value to sanitize.
   * @private
   */
  _commit(raw) {
    const sanitized = digitsOnly(raw).slice(0, this.digitCount);
    this.value = sanitized;
    this.validate();
    this.emitInput(sanitized);

    const complete = sanitized.length >= this.digitCount;
    if (complete && !this._wasComplete) {
      this._wasComplete = true;
      this.dispatchEvent(
        new CustomEvent('fin-complete', {
          detail: { value: sanitized },
          bubbles: true,
          composed: true,
        })
      );
    } else if (!complete) {
      this._wasComplete = false;
    }
  }

  /**
   * Reads the caret position so the active box follows typing and arrows.
   *
   * @private
   */
  _syncSelection() {
    const control = this.controlElement;
    if (control instanceof HTMLInputElement) {
      this._selectionStart = control.selectionStart;
      this.requestUpdate();
    }
  }

  /**
   * Handles typing: only digits survive and the value stops at `length`.
   *
   * @param {InputEvent} event
   */
  handleInput(event) {
    const control = /** @type {HTMLInputElement} */ (event.target);
    const sanitized = digitsOnly(control.value).slice(0, this.digitCount);
    if (control.value !== sanitized) {
      control.value = sanitized;
      control.setSelectionRange(sanitized.length, sanitized.length);
    }
    this._commit(sanitized);
    this._selectionStart = control.selectionStart;
  }

  /**
   * Handles paste: the pasted text is reduced to its digits, ignoring noise
   * such as spaces, hyphens or a full sentence.
   *
   * @param {ClipboardEvent} event
   */
  handlePaste(event) {
    if (this.disabled || this.readonly) {
      return;
    }
    const text = event.clipboardData?.getData('text') ?? '';
    event.preventDefault();
    const control = /** @type {HTMLInputElement} */ (event.target);
    const sanitized = digitsOnly(text).slice(0, this.digitCount);
    control.value = sanitized;
    control.setSelectionRange(sanitized.length, sanitized.length);
    this._commit(sanitized);
    this._selectionStart = sanitized.length;
  }

  /**
   * Moves the caret to the tapped box so typing continues there.
   *
   * @param {PointerEvent} event
   */
  handlePointerDown(event) {
    if (this.disabled || this.readonly) {
      return;
    }
    const control = /** @type {HTMLInputElement} */ (event.currentTarget);
    const rect = control.getBoundingClientRect();
    if (rect.width === 0) {
      return;
    }
    const ratio = (event.clientX - rect.left) / rect.width;
    const rawIndex = Math.floor(ratio * this.digitCount);
    const index = Math.min(Math.max(rawIndex, 0), this.digitCount - 1);
    const caret = Math.min(index, (this.value ?? '').length);
    control.setSelectionRange(caret, caret);
    this._selectionStart = caret;
    this.requestUpdate();
  }

  /**
   * Tracks focus so the active box only shows while the field has focus.
   */
  handleFocus() {
    this._focused = true;
    this._syncSelection();
  }

  /**
   * Marks the field as interacted with, validates and emits `fin-change`.
   */
  handleBlur() {
    this._focused = false;
    this._selectionStart = null;
    this.markTouched();
    this.validate();
    this.emitChange(this.value ?? '');
    this.requestUpdate();
  }

  /**
   * Normalizes `length` and `value` before rendering.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  willUpdate(changed) {
    if (changed.has('length')) {
      const raw = Number(this.length);
      if (!Number.isFinite(raw)) {
        this.length = DEFAULT_LENGTH;
      } else if (raw < MIN_LENGTH || raw > MAX_LENGTH) {
        const clamped = Math.min(Math.max(Math.round(raw), MIN_LENGTH), MAX_LENGTH);
        if (isDev()) {
          console.warn(
            `[fin-elements] fin-otp-input length must be between ${MIN_LENGTH} and ${MAX_LENGTH}; using ${clamped}.`
          );
        }
        this.length = clamped;
      } else if (!Number.isInteger(raw)) {
        this.length = Math.round(raw);
      }
    }

    if (changed.has('value')) {
      const sanitized = digitsOnly(this.value).slice(0, this.digitCount);
      if (sanitized !== (this.value ?? '')) {
        this.value = sanitized;
      }
    }

    if ((this.value ?? '').length < this.digitCount) {
      this._wasComplete = false;
    }
  }

  /**
   * Validates after updates that can change validity.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (['value', 'length', 'required', 'touched'].some((key) => changed.has(key))) {
      this.validate();
    }
  }

  /**
   * Restores the initial value and clears the completion flag.
   */
  formResetCallback() {
    super.formResetCallback();
    this._wasComplete = false;
    this.validate();
  }

  /**
   * Renders one box.
   *
   * @param {number} index Box index.
   * @param {string} value Current code.
   * @param {number} active Index of the active box.
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderBox(index, value, active) {
    const filled = index < value.length;
    const content = filled ? (this.masked ? '•' : value[index]) : '';
    return html`
      <span
        class="box"
        part="box"
        ?data-active=${index === active}
        ?data-filled=${filled}
        aria-hidden="true"
        >${content}</span
      >
    `;
  }

  /**
   * Renders the boxes and the single native input over them.
   *
   * @param {ReturnType<FinOtpInput['fieldIds']>} ids
   * @returns {import('lit').TemplateResult}
   */
  renderControl(ids) {
    const count = this.digitCount;
    const value = this.value ?? '';
    const active = this.activeIndex;

    return html`
      <div class="boxes-wrapper">
        <div
          class="boxes"
          part="boxes"
          ?data-invalid=${this.hasError}
          ?data-disabled=${this.disabled}
          aria-hidden="true"
        >
          ${Array.from({ length: count }, (_, index) => this._renderBox(index, value, active))}
        </div>
        <input
          id=${ids.control}
          class="control"
          type=${this.masked ? 'password' : 'text'}
          .value=${value}
          maxlength=${count}
          inputmode="numeric"
          autocomplete="one-time-code"
          enterkeyhint="done"
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          data-form-type="other"
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @paste=${this.handlePaste}
          @pointerdown=${this.handlePointerDown}
          @focus=${this.handleFocus}
          @blur=${this.handleBlur}
          @keyup=${this._syncSelection}
          @select=${this._syncSelection}
        />
      </div>
      <span class="visually-hidden" id=${`${this._uid}-count`}>${this.digitCountText}</span>
    `;
  }
}

if (!customElements.get('fin-otp-input')) {
  customElements.define('fin-otp-input', FinOtpInput);
}
