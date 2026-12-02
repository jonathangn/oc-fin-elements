import { LitElement, css, html, nothing } from 'lit';
import { FinFieldMixin, fieldStyles } from '../../core/field/fin-field-mixin.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { catalog } from './messages.js';

/**
 * @summary Accessible select based on the native `<select>` element.
 *
 * @customElement fin-select
 *
 * @property {string} label - Visible label, also the accessible name.
 * @property {string} hint - Helper text, referenced with `aria-describedby`.
 * @property {string} error - Error text set by the consumer; wins over validation.
 * @property {boolean} required - Marks the field as required.
 * @property {boolean} disabled - Disables the control.
 * @property {string} name - Name used when submitting a form.
 * @property {string} value - Selected value.
 * @property {{value: string, label: string, disabled?: boolean}[]} options - Options rendered by property.
 * @property {string} placeholder - Text of the disabled first option.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot label - Label content when `label` is not set.
 * @slot hint - Hint content when `hint` is not set.
 * @slot error - Extra error content.
 * @slot default - `<option>` and `<optgroup>` elements.
 *
 * @csspart label - The label element.
 * @csspart field - The field wrapper.
 * @csspart select - The native select.
 * @csspart hint - The hint element.
 * @csspart error - The error element.
 *
 * @fires fin-input - When the selection changes, with `detail.value`.
 * @fires fin-change - When the selection is confirmed, with `detail.value`.
 */
export class FinSelect extends FinFieldMixin(LitElement) {
  static properties = {
    options: { attribute: false },
    placeholder: { type: String },
  };

  static styles = [
    fieldStyles,
    css`
      .select-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        border: var(--fin-border-width-sm) solid var(--fin-color-border);
        border-radius: var(--fin-border-radius-md);
      }

      .select-wrapper:focus-within {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }

      .select-wrapper[data-invalid] {
        border-width: var(--fin-border-width-md);
        border-style: dashed;
        border-color: var(--fin-color-error-border);
      }

      .select-wrapper[data-disabled] {
        background-color: var(--fin-color-disabled-surface);
        color: var(--fin-color-disabled-text);
        border-color: var(--fin-color-disabled-border);
      }

      select {
        appearance: none;
        flex: 1 1 auto;
        width: 100%;
        min-height: 2.75rem;
        padding: var(--fin-spacing-sm) var(--fin-spacing-xl) var(--fin-spacing-sm)
          var(--fin-spacing-sm);
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }

      select:disabled {
        cursor: not-allowed;
      }

      .chevron {
        position: absolute;
        right: var(--fin-spacing-sm);
        pointer-events: none;
        width: 1rem;
        height: 1rem;
      }

      .chevron svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ];

  constructor() {
    super();
    /** @type {{value: string, label: string, disabled?: boolean}[]|undefined} */
    this.options = undefined;
    /** @type {string|undefined} */
    this.placeholder = undefined;
    this.i18n = new FinMessages(this, {
      component: 'fin-select',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Whether the component has a placeholder option.
   *
   * @returns {boolean}
   */
  get hasPlaceholder() {
    return this.placeholder !== undefined;
  }

  /**
   * Validates the selection and updates form validity.
   */
  validate() {
    const value = this.value ?? '';
    const valueMissing = this.required && value === '';
    const message = valueMissing ? this.i18n.t('required') : '';
    this.setFormValue(value, valueMissing ? { valueMissing: true } : {}, message);
    this.setInternalError(valueMissing && this.touched ? message : null);
  }

  /**
   * Handles selection changes.
   */
  handleChange() {
    const select = /** @type {HTMLSelectElement|null} */ (this.controlElement);
    if (!select) {
      return;
    }
    this.value = select.value;
    this.validate();
    this.emitInput(this.value);
  }

  /**
   * Handles blur: validates and confirms the selection.
   */
  handleBlur() {
    this.markTouched();
    this.validate();
    this.emitChange(this.value ?? '');
  }

  /**
   * Syncs options provided through the default slot.
   *
   * @param {Event} event
   */
  handleSlotChange(event) {
    const slot = /** @type {HTMLSlotElement} */ (event.target);
    const assigned = slot.assignedElements();
    const optionLike = assigned.filter(
      (node) => node.tagName === 'OPTION' || node.tagName === 'OPTGROUP'
    );
    if (optionLike.length === 0) {
      return;
    }
    const select = /** @type {HTMLSelectElement|null} */ (this.controlElement);
    if (!select) {
      return;
    }
    for (const node of optionLike) {
      select.appendChild(node.cloneNode(true));
    }
  }

  /**
   * Validates after updates that can change validity.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (['value', 'required', 'touched'].some((key) => changed.has(key))) {
      this.validate();
    }
  }

  /**
   * Renders the select control.
   *
   * @param {ReturnType<FinSelect['fieldIds']>} ids
   * @returns {import('lit').TemplateResult}
   */
  renderControl(ids) {
    return html`
      <div
        class="select-wrapper"
        part="control"
        ?data-invalid=${this.hasError}
        ?data-disabled=${this.disabled}
      >
        <select
          id=${ids.control}
          part="select"
          .value=${this.value ?? ''}
          ?disabled=${this.disabled}
          @change=${this.handleChange}
          @blur=${this.handleBlur}
        >
          ${
            this.hasPlaceholder
              ? html`
                  <option value="" disabled ?selected=${!this.value}>
                    ${this.placeholder || this.i18n.t('placeholder')}
                  </option>
                `
              : nothing
          }
          ${(this.options ?? []).map(
            (option) => html`
              <option
                value=${option.value}
                ?disabled=${option.disabled}
                ?selected=${option.value === this.value}
              >
                ${option.label}
              </option>
            `
          )}
          <slot @slotchange=${this.handleSlotChange}></slot>
        </select>
        <span class="chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </div>
    `;
  }
}

if (!customElements.get('fin-select')) {
  customElements.define('fin-select', FinSelect);
}
