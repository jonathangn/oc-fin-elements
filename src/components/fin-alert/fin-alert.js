import { LitElement, css, html, nothing } from 'lit';
import { visuallyHidden } from '../../core/a11y-styles.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { closeIcon, errorIcon, infoIcon, successIcon, warningIcon } from '../../core/icons.js';
import { catalog } from './messages.js';

const ICONS = {
  info: infoIcon,
  success: successIcon,
  warning: warningIcon,
  error: errorIcon,
};

/**
 * @summary Inline message for information, success, warning and error states.
 *
 * @customElement fin-alert
 *
 * @property {'info'|'success'|'warning'|'error'} variant - Visual variant and role. Default: `info`.
 * @property {string} heading - Optional heading above the content.
 * @property {boolean} dismissible - Shows a dismiss button.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot - Alert content.
 * @slot icon - Replaces the default icon.
 *
 * @csspart container - The alert container.
 * @csspart icon - The icon wrapper.
 * @csspart heading - The heading element.
 * @csspart dismiss - The dismiss button.
 *
 * @fires fin-dismiss - When the dismiss button is activated.
 */
export class FinAlert extends LitElement {
  static properties = {
    variant: { type: String, reflect: true },
    heading: { type: String },
    dismissible: { type: Boolean, reflect: true },
    messages: { attribute: false },
  };

  static styles = [
    visuallyHidden,
    css`
      :host {
        display: block;
        font-family: var(--fin-font-family, system-ui, sans-serif);
      }

      :host([hidden]) {
        display: none;
      }

      .container {
        display: flex;
        align-items: flex-start;
        gap: var(--fin-spacing-sm);
        padding: var(--fin-spacing-md);
        border: var(--fin-border-width-sm) solid transparent;
        border-left-width: var(--fin-border-width-md);
        border-radius: var(--fin-border-radius-md);
        background-color: var(--fin-color-surface-subtle);
        color: var(--fin-color-text);
      }

      :host([variant='info']) .container,
      :host(:not([variant])) .container {
        background-color: var(--fin-color-surface-subtle);
        border-color: var(--fin-color-border);
      }

      :host([variant='success']) .container {
        background-color: var(--fin-color-success-surface);
        border-color: var(--fin-color-success-border);
      }

      :host([variant='warning']) .container {
        background-color: var(--fin-color-surface-subtle);
        border-color: var(--fin-color-hint);
      }

      :host([variant='error']) .container {
        background-color: var(--fin-color-error-surface);
        border-color: var(--fin-color-error-border);
      }

      .icon {
        flex: none;
        width: 1.25rem;
        height: 1.25rem;
        margin-top: 0.125rem;
      }

      :host([variant='success']) .icon {
        color: var(--fin-color-success-text);
      }

      :host([variant='warning']) .icon {
        color: var(--fin-color-hint);
      }

      :host([variant='error']) .icon {
        color: var(--fin-color-error-text);
      }

      .icon svg {
        display: block;
        width: 100%;
        height: 100%;
      }

      .content {
        flex: 1 1 auto;
        min-width: 0;
      }

      .heading {
        margin: 0 0 var(--fin-spacing-xs);
        font-size: var(--fin-font-size-sm);
        font-weight: var(--fin-font-weight-semibold);
      }

      .message {
        font-size: var(--fin-font-size-sm);
        line-height: var(--fin-line-height-normal);
      }

      .dismiss {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        padding: 0;
        border: 0;
        border-radius: var(--fin-border-radius-sm);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }

      .dismiss:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }

      .dismiss svg {
        display: block;
        width: 1rem;
        height: 1rem;
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'info';
    /** @type {string|undefined} */
    this.heading = undefined;
    this.dismissible = false;
    /** @type {Record<string, string>|undefined} */
    this.messages = undefined;
    this.i18n = new FinMessages(this, {
      component: 'fin-alert',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * ARIA role for the current severity: assertive for problems, polite otherwise.
   *
   * @returns {'alert'|'status'}
   */
  get role() {
    return this.variant === 'error' || this.variant === 'warning' ? 'alert' : 'status';
  }

  /**
   * Dismisses the alert and emits `fin-dismiss`.
   */
  dismiss() {
    this.dispatchEvent(new CustomEvent('fin-dismiss', { bubbles: true, composed: true }));
    this.hidden = true;
  }

  /**
   * Renders the alert.
   *
   * @returns {import('lit').TemplateResult}
   */
  render() {
    const icon = ICONS[this.variant] ?? ICONS.info;
    return html`
      <div class="container" part="container" role=${this.role}>
        <span class="icon" part="icon" aria-hidden="true">${icon}</span>
        <span class="visually-hidden">${this.i18n.t(this.variant)}</span>
        <div class="content">
          ${this.heading ? html`<p class="heading" part="heading">${this.heading}</p>` : nothing}
          <div class="message"><slot></slot></div>
        </div>
        ${
          this.dismissible
            ? html`
                <button
                  type="button"
                  class="dismiss"
                  part="dismiss"
                  aria-label=${this.i18n.t('dismiss')}
                  @click=${this.dismiss}
                >
                  ${closeIcon}
                </button>
              `
            : nothing
        }
        <slot name="icon"></slot>
      </div>
    `;
  }
}

if (!customElements.get('fin-alert')) {
  customElements.define('fin-alert', FinAlert);
}
