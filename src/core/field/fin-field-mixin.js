/**
 * Shared behaviour for every form control in fin-elements.
 *
 * Adds label, hint, error, required, disabled, readonly and name, generates
 * unique ids per instance, wires `aria-describedby` and `aria-invalid`, renders
 * the field chrome through `renderField()`, and participates in native forms
 * through `ElementInternals`.
 *
 * A control only implements `renderControl(ids)`; `renderField()` draws the
 * label, the control and the feedback around it.
 *
 * @example
 * class FinThing extends FinFieldMixin(LitElement) {
 *   renderControl(ids) {
 *     return html`<input id=${ids.control} class="control" ... />`;
 *   }
 * }
 */
import { css, html, nothing } from 'lit';
import { errorIcon } from '../icons.js';

let globalCounter = 0;

/**
 * Mixin adding form-field behaviour to a Lit element.
 *
 * @param {typeof import('lit').LitElement} Base Base element class.
 * @returns {typeof import('lit').LitElement} Extended class.
 */
export function FinFieldMixin(Base) {
  /**
   * Base class with field behaviour.
   */
  class FinFieldElement extends Base {
    static formAssociated = true;

    static properties = {
      label: { type: String },
      hint: { type: String },
      error: { type: String },
      required: { type: Boolean, reflect: true },
      disabled: { type: Boolean, reflect: true },
      readonly: { type: Boolean, reflect: true },
      name: { type: String, reflect: true },
      value: { type: String },
      messages: { attribute: false },
    };

    constructor() {
      super();
      /** @private */
      this._uid = `${this.localName || 'fin-field'}-${++globalCounter}`;
      /** @type {string|undefined} */
      this.label = undefined;
      /** @type {string|undefined} */
      this.hint = undefined;
      /** @type {string|undefined} */
      this.error = undefined;
      this.required = false;
      this.disabled = false;
      this.readonly = false;
      /** @type {string|undefined} */
      this.name = undefined;
      /** @type {string|undefined} */
      this.value = undefined;
      /** @type {Record<string, string>|undefined} */
      this.messages = undefined;
      /** @private */
      this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
      /** @private */
      this._initialValue = this.value ?? '';
      /** @private */
      this._touched = false;
      /** @private */
      this._internalError = null;
    }

    /**
     * Whether each named slot has assigned content.
     *
     * @returns {Record<string, boolean>}
     */
    get slotPresence() {
      this._slotPresence ??= { label: false, hint: false, error: false };
      return this._slotPresence;
    }

    /**
     * Element internals, when the browser supports them.
     *
     * @returns {ElementInternals|null}
     */
    get internals() {
      return this._internals;
    }

    /**
     * Unique ids for the internal parts of this instance.
     *
     * @returns {{control: string, label: string, hint: string, error: string, describedby: string}}
     */
    get fieldIds() {
      const base = this._uid;
      const hint = `${base}-hint`;
      const error = `${base}-error`;
      const primary = this.hasError ? error : hint;
      return {
        control: `${base}-control`,
        label: `${base}-label`,
        hint,
        error,
        describedby: [primary, ...this.extraDescribedBy()].filter(Boolean).join(' '),
      };
    }

    /**
     * Error text to show: a consumer-assigned error wins over the component's own
     * validation message.
     *
     * @returns {string|null}
     */
    get errorMessage() {
      return this.error ?? this._internalError ?? null;
    }

    /**
     * Sets or clears the component's own error message.
     *
     * @param {string|null} message
     */
    setInternalError(message) {
      if (this._internalError !== message) {
        this._internalError = message;
        this.requestUpdate();
      }
    }

    /**
     * Accessible text for the required indicator, when the component declares a
     * `required` message.
     *
     * @returns {string}
     */
    get requiredAccessibleText() {
      const catalog = this.i18n?.catalog;
      if (!catalog) {
        return '';
      }
      const declared = Object.values(catalog).some((messages) => 'required' in messages);
      return declared ? this.i18n.t('required') : '';
    }

    /**
     * Extra element ids to append to `aria-describedby`.
     *
     * Subclasses override this to add their own descriptions.
     *
     * @returns {string[]}
     */
    extraDescribedBy() {
      return [];
    }

    /**
     * Whether the control currently shows an error.
     *
     * @returns {boolean}
     */
    get hasError() {
      return this.errorMessage !== null;
    }

    /**
     * Accessibility attributes shared by every control.
     *
     * @returns {Record<string, string|null>} Attribute name to value, or `null` to remove it.
     */
    get controlAria() {
      return {
        'aria-required': this.required ? 'true' : null,
        'aria-invalid': this.hasError ? 'true' : null,
        'aria-describedby': this.fieldIds.describedby || null,
        'aria-disabled': this.disabled ? 'true' : null,
        'aria-readonly': this.readonly ? 'true' : null,
      };
    }

    /**
     * Applies the shared ARIA attributes to the internal control.
     *
     * Lit templates do not support attribute spreading, so every control gets
     * identical wiring from here instead of repeating the attributes.
     *
     * @param {Element} element Internal control.
     */
    applyControlAria(element) {
      for (const [name, value] of Object.entries(this.controlAria)) {
        if (value === null) {
          element.removeAttribute(name);
        } else {
          element.setAttribute(name, value);
        }
      }
    }

    /**
     * Applies ARIA wiring after each render.
     *
     * @param {Map<PropertyKey, unknown>} changed
     */
    updated(changed) {
      super.updated?.(changed);
      const control = this.controlElement;
      if (control) {
        this.applyControlAria(control);
      }
    }

    /**
     * Remembers the initial value after the first render.
     *
     * @param {Map<PropertyKey, unknown>} changed
     */
    firstUpdated(changed) {
      super.firstUpdated?.(changed);
      this._initialValue = this.value ?? '';
    }

    /**
     * Renders the label, the control and the feedback region.
     *
     * @param {import('lit').TemplateResult} control Rendered control.
     * @returns {import('lit').TemplateResult}
     */
    renderField(control) {
      const ids = this.fieldIds;
      const slots = this.slotPresence;
      const showError = this.hasError || Boolean(slots.error);
      const showHint = !showError;
      return html`
        <div class="field" part="field">
          <label class="field-label" part="label" id=${ids.label} for=${ids.control}>
            ${this.label ? html`${this.label}` : nothing}
            <slot name="label" @slotchange=${this.handleFieldSlotChange}></slot>
            ${
              this.required
                ? html`<span class="field-required" aria-hidden="true">*</span>
                    <span class="visually-hidden">${this.requiredAccessibleText}</span>`
                : nothing
            }
          </label>
          ${control}
          <div class="field-feedback">
            <p class="field-hint" part="hint" id=${ids.hint} ?hidden=${!showHint}>
              ${this.hint ? html`${this.hint}` : nothing}
              <slot name="hint" @slotchange=${this.handleFieldSlotChange}></slot>
            </p>
            <div
              class="field-live"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              id=${ids.error}
            >
              ${
                this.hasError
                  ? html`
                      <p class="field-error" part="error">
                        <span class="field-error-icon" aria-hidden="true">${errorIcon}</span>
                        <span>${this.errorMessage}</span>
                      </p>
                    `
                  : nothing
              }
            </div>
            <slot name="error" @slotchange=${this.handleFieldSlotChange}></slot>
          </div>
        </div>
      `;
    }

    /**
     * Renders the control. Subclasses must implement it.
     *
     * @param {ReturnType<FinFieldElement['fieldIds']>} _ids
     */
    renderControl(_ids) {
      throw new Error(`${this.localName} must implement renderControl(ids)`);
    }

    /**
     * Renders the field with its control.
     *
     * @returns {import('lit').TemplateResult}
     */
    render() {
      return this.renderField(this.renderControl(this.fieldIds));
    }

    /**
     * The internal form control element, used as the validity anchor.
     *
     * @returns {HTMLElement|null}
     */
    get controlElement() {
      return (
        this.shadowRoot?.querySelector('input, select, textarea, button[data-control]') ?? null
      );
    }

    /**
     * Reflects the value into the form and updates validity.
     *
     * @param {string|File|FormData|null|undefined} value Value submitted with the form.
     * @param {object} [flags] Validity flags, as accepted by `ElementInternals.setValidity`.
     * @param {string} [message]
     */
    setFormValue(value, flags = {}, message = '') {
      if (!this._internals) {
        return;
      }
      this._internals.setFormValue(value ?? null);
      this._internals.setValidity(flags, message, this.controlElement ?? undefined);
    }

    /**
     * Reports whether the control is valid.
     *
     * @returns {boolean}
     */
    checkValidity() {
      return this._internals ? this._internals.checkValidity() : true;
    }

    /**
     * Reports validity and shows the browser message when invalid.
     *
     * @returns {boolean}
     */
    reportValidity() {
      return this._internals ? this._internals.reportValidity() : true;
    }

    /**
     * Native form reset: restores the initial value and clears own error state.
     */
    formResetCallback() {
      this.value = this._initialValue;
      this._touched = false;
      this.error = undefined;
      this._internalError = null;
    }

    /**
     * Native form disabled state.
     *
     * @param {boolean} disabled
     */
    formDisabledCallback(disabled) {
      this.disabled = disabled;
    }

    /**
     * Marks the control as interacted with, enabling own validation messages.
     */
    markTouched() {
      this._touched = true;
    }

    /**
     * Whether the control has been interacted with.
     *
     * @returns {boolean}
     */
    get touched() {
      return this._touched;
    }

    /**
     * Emits `fin-input` with the current value.
     *
     * @param {string} value
     */
    emitInput(value) {
      this.dispatchEvent(
        new CustomEvent('fin-input', { detail: { value }, bubbles: true, composed: true })
      );
    }

    /**
     * Emits `fin-change` with the current value.
     *
     * @param {string} value
     */
    emitChange(value) {
      this.dispatchEvent(
        new CustomEvent('fin-change', { detail: { value }, bubbles: true, composed: true })
      );
    }
  }

  return FinFieldElement;
}

/**
 * Styles shared by every field: label, hint, error and the persistent live
 * region.
 */
export const fieldStyles = css`
  :host {
    display: block;
    font-family: var(--fin-font-family, system-ui, sans-serif);
    color: var(--fin-color-text);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--fin-spacing-xs);
    min-width: 0;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  .field-label {
    display: inline-flex;
    align-items: baseline;
    gap: var(--fin-spacing-xs);
    font-size: var(--fin-font-size-sm);
    font-weight: var(--fin-font-weight-medium);
    color: var(--fin-color-text);
  }

  .field-required {
    color: var(--fin-color-error-text);
  }

  .field-feedback {
    display: flex;
    flex-direction: column;
    gap: var(--fin-spacing-xs);
    font-size: var(--fin-font-size-sm);
  }

  .field-hint {
    margin: 0;
    color: var(--fin-color-hint);
  }

  .field-hint[hidden] {
    display: none;
  }

  .field-error {
    display: flex;
    align-items: flex-start;
    gap: var(--fin-spacing-xs);
    margin: 0;
    color: var(--fin-color-error-text);
    font-weight: var(--fin-font-weight-medium);
  }

  .field-error-icon {
    flex: none;
    width: 1.125em;
    height: 1.125em;
  }

  .field-error-icon svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`;
