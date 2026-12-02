import { LitElement, css, html, nothing } from 'lit';
import { FinFieldMixin, fieldStyles } from '../../core/field/fin-field-mixin.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { eyeIcon, eyeOffIcon } from '../../core/icons.js';
import { catalog } from './messages.js';

/**
 * @summary Accessible text field used as the base for financial inputs.
 *
 * Extend this class and override `formatValue(raw)` / `parseValue(displayed)` to
 * show a formatted value while keeping `value` unformatted. See the extension
 * section of the component guide.
 *
 * @customElement fin-input
 *
 * @property {string} label - Visible label, also the accessible name.
 * @property {string} hint - Helper text, referenced with `aria-describedby`.
 * @property {string} error - Error text set by the consumer; wins over validation.
 * @property {boolean} required - Marks the field as required.
 * @property {boolean} disabled - Disables the control.
 * @property {boolean} readonly - Makes the control read-only.
 * @property {string} name - Name used when submitting a form.
 * @property {string} value - Current value.
 * @property {'text'|'email'|'tel'|'password'|'search'} type - Input type. Default: `text`.
 * @property {string} placeholder - Placeholder text.
 * @property {string} autocomplete - Native autocomplete hint.
 * @property {string} inputmode - Virtual keyboard hint.
 * @property {number} maxlength - Maximum length.
 * @property {string} pattern - Native validation pattern.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot label - Label content when `label` is not set.
 * @slot hint - Hint content when `hint` is not set.
 * @slot error - Extra error content.
 * @slot prefix - Content before the control.
 * @slot suffix - Content after the control.
 *
 * @csspart label - The label element.
 * @csspart field - The field wrapper.
 * @csspart input - The native input.
 * @csspart hint - The hint element.
 * @csspart error - The error element.
 * @csspart toggle - The show/hide password button.
 *
 * @fires fin-input - On every value change, with `detail.value`.
 * @fires fin-change - On blur or confirmation, with `detail.value`.
 */
export class FinInput extends FinFieldMixin(LitElement) {
  static properties = {
    type: { type: String, reflect: true },
    placeholder: { type: String },
    autocomplete: { type: String },
    inputmode: { type: String },
    maxlength: { type: Number },
    pattern: { type: String },
  };

  static styles = [
    fieldStyles,
    css`
      .control-wrapper {
        display: flex;
        align-items: center;
        gap: var(--fin-spacing-sm);
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        border: var(--fin-border-width-sm) solid var(--fin-color-border);
        border-radius: var(--fin-border-radius-md);
        padding: 0 var(--fin-spacing-sm);
        min-height: 2.75rem;
      }

      .control-wrapper:focus-within {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }

      .control-wrapper[data-invalid] {
        border-width: var(--fin-border-width-md);
        border-style: dashed;
        border-color: var(--fin-color-error-border);
      }

      .control-wrapper[data-disabled] {
        background-color: var(--fin-color-disabled-surface);
        color: var(--fin-color-disabled-text);
        border-color: var(--fin-color-disabled-border);
      }

      input {
        flex: 1 1 auto;
        min-width: 0;
        border: 0;
        padding: var(--fin-spacing-sm) 0;
        background: transparent;
        color: inherit;
        font: inherit;
        outline: none;
      }

      input::placeholder {
        color: var(--fin-color-hint);
      }

      .toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.75rem;
        height: 2.75rem;
        margin-right: calc(var(--fin-spacing-sm) * -1);
        padding: 0;
        border: 0;
        border-radius: var(--fin-border-radius-md);
        background: transparent;
        color: var(--fin-color-text);
        cursor: pointer;
      }

      .toggle:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: calc(var(--fin-focus-ring-offset) * -1);
      }

      .toggle svg,
      .slot-icon svg {
        display: block;
        width: 1.25rem;
        height: 1.25rem;
      }
    `,
  ];

  constructor() {
    super();
    this.type = 'text';
    /** @type {string|undefined} */
    this.placeholder = undefined;
    /** @type {string|undefined} */
    this.autocomplete = undefined;
    /** @type {string|undefined} */
    this.inputmode = undefined;
    /** @type {number|undefined} */
    this.maxlength = undefined;
    /** @type {string|undefined} */
    this.pattern = undefined;
    this._passwordVisible = false;
    this.i18n = new FinMessages(this, {
      component: 'fin-input',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Native input type: `password` becomes `text` while the value is revealed.
   *
   * @returns {string}
   */
  get resolvedType() {
    if (this.type === 'password' && this._passwordVisible) {
      return 'text';
    }
    return this.type ?? 'text';
  }

  /**
   * Formats the raw value for display. Subclasses override this.
   *
   * @param {string} raw
   * @returns {string}
   */
  formatValue(raw) {
    return raw;
  }

  /**
   * Converts the displayed value back to the stored value. Subclasses override this.
   *
   * @param {string} displayed
   * @returns {string}
   */
  parseValue(displayed) {
    return displayed;
  }

  /**
   * Validates the current value and updates form validity.
   */
  validate() {
    const value = this.value ?? '';
    let flags = {};
    let message = '';

    if (this.required && value === '') {
      flags = { valueMissing: true };
      message = this.i18n.t('required');
    } else if (value !== '' && this.pattern) {
      const regex = new RegExp(`^(?:${this.pattern})$`, 'u');
      if (!regex.test(value)) {
        flags = { patternMismatch: true };
        message = this.i18n.t('pattern');
      }
    }

    if (message) {
      this.setInternalError(this.touched ? message : null);
    } else {
      this.setInternalError(null);
    }
    this.setFormValue(value, flags, message);
  }

  /**
   * Handles user input: parses, stores, validates and emits.
   *
   * @param {InputEvent} event
   */
  handleInput(event) {
    const input = /** @type {HTMLInputElement} */ (event.target);
    this.value = this.parseValue(input.value);
    this.validate();
    this.emitInput(this.value);
  }

  /**
   * Handles blur: marks the field touched, validates and emits change.
   */
  handleBlur() {
    this.markTouched();
    this.validate();
    this.emitChange(this.value ?? '');
    if (this.type === 'password') {
      this._passwordVisible = false;
      this.requestUpdate();
    }
  }

  /**
   * Toggles password visibility.
   */
  togglePassword() {
    this._passwordVisible = !this._passwordVisible;
    this.requestUpdate();
    this.updateComplete.then(() => {
      const input = /** @type {HTMLInputElement|null} */ (this.controlElement);
      input?.focus();
    });
  }

  /**
   * Validates after updates that can change validity.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (['value', 'required', 'pattern', 'touched'].some((key) => changed.has(key))) {
      this.validate();
    }
  }

  /**
   * Renders the input control.
   *
   * @param {ReturnType<FinInput['fieldIds']>} ids
   * @returns {import('lit').TemplateResult}
   */
  renderControl(ids) {
    const hasToggle = this.type === 'password';
    return html`
      <div
        class="control-wrapper"
        part="control"
        ?data-invalid=${this.hasError}
        ?data-disabled=${this.disabled}
      >
        <span class="slot-icon"><slot name="prefix"></slot></span>
        <input
          id=${ids.control}
          part="input"
          type=${this.resolvedType}
          .value=${this.formatValue(this.value ?? '')}
          placeholder=${this.placeholder ?? nothing}
          autocomplete=${this.autocomplete ?? nothing}
          inputmode=${this.inputmode ?? nothing}
          maxlength=${this.maxlength ?? nothing}
          pattern=${this.pattern ?? nothing}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @blur=${this.handleBlur}
        />
        ${
          hasToggle
            ? html`
                <button
                  type="button"
                  class="toggle"
                  part="toggle"
                  aria-pressed=${this._passwordVisible ? 'true' : 'false'}
                  aria-label=${this.i18n.t(
                    this._passwordVisible ? 'hide-password' : 'show-password'
                  )}
                  @click=${this.togglePassword}
                >
                  ${this._passwordVisible ? eyeOffIcon : eyeIcon}
                </button>
              `
            : nothing
        }
        <span class="slot-icon"><slot name="suffix"></slot></span>
      </div>
    `;
  }
}

if (!customElements.get('fin-input')) {
  customElements.define('fin-input', FinInput);
}
