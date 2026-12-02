import { LitElement, css, html, nothing } from 'lit';
import { visuallyHidden } from '../../core/a11y-styles.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { catalog } from './messages.js';

/**
 * @summary Accessible, themeable button with variants, loading state and native
 * form submission.
 *
 * @customElement fin-button
 *
 * @property {'primary'|'secondary'|'ghost'|'danger'} variant - Visual variant. Default: 'primary'.
 * @property {'button'|'submit'|'reset'} type - Native button type. Default: 'button'.
 * @property {boolean} disabled - Disables the button and removes it from tab order.
 * @property {boolean} loading - Shows a progress indicator, sets `aria-busy` and blocks activation.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @attribute {string} variant - Reflects the `variant` property.
 * @attribute {string} type - Reflects the `type` property.
 * @attribute {boolean} disabled - Reflects the `disabled` property.
 * @attribute {boolean} loading - Reflects the `loading` property.
 *
 * @slot - Button label.
 * @slot prefix - Content before the label, typically an icon.
 * @slot suffix - Content after the label, typically an icon.
 *
 * @csspart button - The native `<button>` element.
 * @csspart label - The label wrapper.
 * @csspart spinner - The loading indicator.
 *
 * @fires click - Native click, forwarded from the internal button to the host.
 */
export class FinButton extends LitElement {
  static properties = {
    variant: { type: String, reflect: true },
    type: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    messages: { attribute: false },
  };

  static styles = [
    visuallyHidden,
    css`
      :host {
        display: inline-block;
        font-family: var(--fin-font-family, system-ui, sans-serif);
      }

      :host([hidden]) {
        display: none;
      }

      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--fin-spacing-sm);
        min-height: 2.75rem;
        padding: var(--fin-spacing-sm) var(--fin-spacing-lg);
        border: var(--fin-border-width-sm) solid transparent;
        border-radius: var(--fin-border-radius-md);
        font-family: inherit;
        font-size: var(--fin-font-size-md);
        font-weight: var(--fin-font-weight-semibold);
        line-height: var(--fin-line-height-tight);
        cursor: pointer;
        position: relative;
        transition:
          background-color 150ms ease,
          border-color 150ms ease,
          color 150ms ease;
      }

      button:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }

      :host([variant='primary']) button,
      :host(:not([variant])) button {
        background-color: var(--fin-color-primary);
        color: var(--fin-color-primary-text);
        border-color: var(--fin-color-primary);
      }

      :host([variant='primary']) button:hover:not(:disabled),
      :host(:not([variant])) button:hover:not(:disabled) {
        background-color: var(--fin-color-primary-hover);
        border-color: var(--fin-color-primary-hover);
      }

      :host([variant='secondary']) button {
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        border-color: var(--fin-color-border);
      }

      :host([variant='secondary']) button:hover:not(:disabled) {
        background-color: var(--fin-color-surface-subtle);
      }

      :host([variant='ghost']) button {
        background-color: transparent;
        /* --fin-color-primary (#60a5fa on dark) fails AA on a dark surface. */
        color: var(--fin-color-text);
        border-color: transparent;
        text-decoration: underline;
        text-underline-offset: 0.2em;
      }

      :host([variant='ghost']) button:hover:not(:disabled) {
        background-color: var(--fin-color-surface-subtle);
      }

      :host([variant='danger']) button {
        background-color: var(--fin-color-error);
        color: var(--fin-color-surface);
        border-color: var(--fin-color-error);
      }

      :host([variant='danger']) button:hover:not(:disabled) {
        background-color: var(--fin-color-error-border);
      }

      button:disabled {
        background-color: var(--fin-color-disabled-surface);
        color: var(--fin-color-disabled-text);
        border-color: var(--fin-color-disabled-border);
        cursor: not-allowed;
      }

      .label {
        display: inline-flex;
        align-items: center;
        gap: var(--fin-spacing-sm);
      }

      .spinner {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 1.25rem;
        height: 1.25rem;
        margin: -0.625rem 0 0 -0.625rem;
        border: var(--fin-border-width-md) solid currentColor;
        border-right-color: transparent;
        border-radius: var(--fin-border-radius-full);
        animation: fin-button-spin 700ms linear infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        button {
          transition: none;
        }

        .spinner {
          animation-duration: 2400ms;
        }
      }

      @keyframes fin-button-spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'primary';
    this.type = 'button';
    this.disabled = false;
    this.loading = false;
    /** @type {Record<string, string>|undefined} */
    this.messages = undefined;
    this.i18n = new FinMessages(this, {
      component: 'fin-button',
      catalog,
      getMessages: () => this.messages,
    });
    this._labelWidth = null;
    this._onClick = this._onClick.bind(this);
  }

  /**
   * Reserves the label width while loading so the button does not jump.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (changed.has('loading') && this.loading) {
      const label = this.renderRoot.querySelector('[part="label"]');
      if (label) {
        this._labelWidth = label.getBoundingClientRect().width;
        this.style.minWidth = `${Math.ceil(this._labelWidth)}px`;
      }
    } else if (changed.has('loading') && !this.loading) {
      this.style.minWidth = '';
    }
  }

  /**
   * Forwards activation to the host and, for submit/reset, to the form.
   *
   * @param {MouseEvent} event
   */
  _onClick(event) {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (this.type === 'submit' || this.type === 'reset') {
      const form = this._closestForm();
      if (form) {
        if (this.type === 'submit') {
          form.requestSubmit();
        } else {
          form.reset();
        }
      }
    }
  }

  /**
   * Finds the ancestor form, crossing shadow boundaries.
   *
   * @returns {HTMLFormElement|null}
   */
  _closestForm() {
    let node = /** @type {Node|null} */ (this);
    while (node) {
      if (node instanceof HTMLFormElement) {
        return node;
      }
      if (node.parentNode) {
        node = node.parentNode;
      } else {
        const root = node.getRootNode?.();
        node = root instanceof ShadowRoot ? root.host : null;
      }
    }
    return null;
  }

  /**
   * Renders the button.
   *
   * @returns {import('lit').TemplateResult}
   */
  render() {
    const busy = this.loading;
    return html`
      <button
        part="button"
        type=${this.type}
        ?disabled=${this.disabled || busy}
        aria-busy=${busy ? 'true' : nothing}
        aria-disabled=${this.disabled || busy ? 'true' : nothing}
        @click=${this._onClick}
      >
        <span class="label" part="label">
          <slot name="prefix"></slot>
          <slot></slot>
          <slot name="suffix"></slot>
        </span>
        ${
          busy
            ? html`
                <span class="spinner" part="spinner" aria-hidden="true"></span>
                <span class="visually-hidden">${this.i18n.t('loading')}</span>
              `
            : nothing
        }
      </button>
    `;
  }
}

if (!customElements.get('fin-button')) {
  customElements.define('fin-button', FinButton);
}
