import { LitElement, css, html, nothing } from 'lit';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { formatMoney, maskAccountNumber } from '../../core/format/money.js';
import { catalog } from './messages.js';

const ACCOUNT_TYPES = ['savings', 'checking', 'credit-card', 'other'];

/**
 * @summary Bank account card with the number and balance masked by default.
 *
 * The masked number and the hidden balance are the only values written to the
 * DOM: the full number and the real balance stay in the element properties, so
 * page screenshots, DOM inspection and assistive technology cannot read them.
 *
 * @customElement fin-account-card
 *
 * @property {string} name - Account name.
 * @property {'savings'|'checking'|'credit-card'|'other'} type - Account type. Default: `other`.
 * @property {string} number - Account number; only the last four digits are shown.
 * @property {string} balance - Decimal balance string.
 * @property {string} currency - ISO currency code. Default: `COP`.
 * @property {string} locale - Formatting locale. Default: `es-CO`.
 * @property {boolean} balanceVisible - Shows the balance. Reflected.
 * @property {number} revealTimeout - Milliseconds before hiding again; 0 disables. Default: 30000.
 * @property {boolean} selectable - Makes the card selectable.
 * @property {boolean} selected - Selected state, controlled by the consumer.
 * @property {boolean} loading - Shows a skeleton instead of the data.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @slot actions - Extra actions placed next to the balance toggle.
 * @slot icon - Replaces the type icon.
 *
 * @csspart card - The card container.
 * @csspart name - The account name.
 * @csspart type - The account type label.
 * @csspart number - The masked number.
 * @csspart balance - The balance value.
 * @csspart toggle - The show/hide balance button.
 * @csspart select - The selection control.
 *
 * @fires fin-visibility-change - When the user toggles the balance, with `detail.visible`.
 * @fires fin-selected-change - When the user changes the selection, with `detail.selected`.
 */
export class FinAccountCard extends LitElement {
  static properties = {
    name: { type: String },
    type: { type: String },
    number: { type: String },
    balance: { type: String },
    currency: { type: String },
    locale: { type: String },
    balanceVisible: { type: Boolean, attribute: 'balance-visible', reflect: true },
    revealTimeout: { type: Number, attribute: 'reveal-timeout' },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    messages: { attribute: false },
  };

  static styles = css`
    :host {
      display: block;
      font-family: var(--fin-font-family, system-ui, sans-serif);
      color: var(--fin-color-text);
    }

    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--fin-spacing-sm);
      padding: var(--fin-spacing-lg);
      background-color: var(--fin-color-surface);
      border: var(--fin-border-width-sm) solid var(--fin-color-border-subtle);
      border-radius: var(--fin-border-radius-lg);
      min-width: 0;
    }

    :host([selected]) .card {
      border-width: var(--fin-border-width-md);
      border-color: var(--fin-color-primary);
      box-shadow: inset 0 0 0 var(--fin-border-width-sm) var(--fin-color-primary);
    }

    .header {
      display: flex;
      align-items: center;
      gap: var(--fin-spacing-sm);
    }

    .icon {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: var(--fin-border-radius-full);
      background-color: var(--fin-color-surface-subtle);
      color: var(--fin-color-text-subtle);
    }

    .icon svg {
      width: 1.25rem;
      height: 1.25rem;
    }

    .identity {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .name {
      font-weight: var(--fin-font-weight-semibold);
      overflow-wrap: anywhere;
    }

    .type {
      font-size: var(--fin-font-size-sm);
      color: var(--fin-color-text-subtle);
    }

    .number {
      font-family: var(--fin-font-family-mono, monospace);
      font-size: var(--fin-font-size-sm);
      color: var(--fin-color-text-subtle);
      letter-spacing: 0.05em;
    }

    .balance-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--fin-spacing-sm);
      flex-wrap: wrap;
    }

    .balance-block {
      display: flex;
      flex-direction: column;
      gap: var(--fin-spacing-xs);
      min-width: 0;
    }

    .balance-label {
      font-size: var(--fin-font-size-sm);
      color: var(--fin-color-text-subtle);
    }

    .balance {
      font-size: var(--fin-font-size-2xl);
      font-weight: var(--fin-font-weight-bold);
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }

    .balance[data-negative]::before {
      content: '−';
      margin-right: 0.1em;
    }

    .toggle {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: var(--fin-spacing-xs);
      background-color: var(--fin-color-surface);
      min-height: 2.75rem;
      padding: var(--fin-spacing-xs) var(--fin-spacing-sm);
      border: var(--fin-border-width-sm) solid var(--fin-color-border);
      border-radius: var(--fin-border-radius-md);
      background-color: transparent;
      color: var(--fin-color-text);
      font: inherit;
      font-size: var(--fin-font-size-sm);
      cursor: pointer;
      z-index: 1;
    }

    .actions {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: var(--fin-spacing-sm);
    }

    .toggle:focus-visible,
    .select:focus-visible {
      outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
      outline-offset: var(--fin-focus-ring-offset);
    }

    .select {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      padding: 0;
      border: 0;
      border-radius: inherit;
      background: transparent;
      cursor: pointer;
      z-index: 0;
    }

    .select:focus-visible {
      outline-offset: calc(var(--fin-focus-ring-offset) * -1);
    }

    .skeleton {
      display: grid;
      gap: var(--fin-spacing-sm);
    }

    .skeleton-row {
      height: 1rem;
      border-radius: var(--fin-border-radius-sm);
      background-color: var(--fin-color-disabled-surface);
    }

    .skeleton-row[data-wide] {
      height: 1.75rem;
    }

    @media (prefers-reduced-motion: no-preference) {
      .skeleton-row {
        animation: fin-account-card-pulse 1500ms ease-in-out infinite;
      }
    }

    @keyframes fin-account-card-pulse {
      50% {
        opacity: 0.55;
      }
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
  `;

  constructor() {
    super();
    /** @type {string|undefined} */
    this.name = undefined;
    this.type = 'other';
    /** @type {string|undefined} */
    this.number = undefined;
    /** @type {string|undefined} */
    this.balance = undefined;
    /** @type {string|undefined} */
    this.currency = undefined;
    /** @type {string|undefined} */
    this.locale = undefined;
    this.balanceVisible = false;
    this.revealTimeout = 30000;
    this.selectable = false;
    this.selected = false;
    this.loading = false;
    /** @type {Record<string, string>|undefined} */
    this.messages = undefined;
    /** @private */
    this._hideTimer = null;
    /** @private */
    this._announcement = '';
    /** @private */
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    this.i18n = new FinMessages(this, {
      component: 'fin-account-card',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Connects the visibility listener.
   */
  connectedCallback() {
    super.connectedCallback();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
    if (this.balanceVisible) {
      this._scheduleHide();
    }
  }

  /**
   * Clears timers and hides the balance without emitting an event.
   */
  disconnectedCallback() {
    super.disconnectedCallback();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
    this._clearHideTimer();
    this.balanceVisible = false;
  }

  /**
   * Masked account number; never the full number.
   *
   * @returns {string}
   */
  get maskedNumber() {
    return maskAccountNumber(this.number);
  }

  /**
   * Label for the balance, which differs for credit cards.
   *
   * @returns {string}
   */
  get balanceLabel() {
    const key = this.type === 'credit-card' ? 'credit-label' : 'balance-label';
    return this.i18n.t(key);
  }

  /**
   * Translated account type label.
   *
   * @returns {string}
   */
  get typeLabel() {
    const key = ACCOUNT_TYPES.includes(this.type) ? this.type : 'other';
    return this.i18n.t(`type-${key}`);
  }

  /**
   * Formats the balance for display, or a mask when hidden.
   *
   * @returns {string}
   */
  get balanceText() {
    if (!this.balanceVisible) {
      return '••••••';
    }
    return formatMoney(this.balance, {
      locale: this.locale,
      currency: this.currency,
    });
  }

  /**
   * Accessible name combining name, type, last four digits and balance state.
   *
   * @returns {string}
   */
  get accessibleName() {
    const last4 = String(this.number ?? '')
      .replace(/\D/g, '')
      .slice(-4);
    const parts = [this.name, this.typeLabel];
    if (last4) {
      parts.push(this.i18n.t('ending-in', { last4 }));
    }
    parts.push(this.balanceVisible ? this.balanceText : this.i18n.t('balance-hidden'));
    return parts.filter(Boolean).join(', ');
  }

  /**
   * Clears the pending hide timer.
   */
  _clearHideTimer() {
    if (this._hideTimer !== null) {
      clearTimeout(this._hideTimer);
      this._hideTimer = null;
    }
  }

  /**
   * Starts the auto-hide timer when a timeout is configured.
   */
  _scheduleHide() {
    this._clearHideTimer();
    const timeout = Number(this.revealTimeout);
    if (!Number.isFinite(timeout) || timeout <= 0) {
      return;
    }
    this._hideTimer = setTimeout(() => {
      this._hideTimer = null;
      this.balanceVisible = false;
      this.dispatchEvent(
        new CustomEvent('fin-visibility-change', {
          detail: { visible: false },
          bubbles: true,
          composed: true,
        })
      );
    }, timeout);
  }

  /**
   * Hides the balance when the tab becomes hidden.
   */
  _onVisibilityChange() {
    if (document.visibilityState === 'hidden' && this.balanceVisible) {
      this._hideBalance(false);
    }
  }

  /**
   * Hides the balance, optionally announcing and emitting the change.
   *
   * @param {boolean} announce Whether this is a user-initiated change.
   */
  _hideBalance(announce) {
    this._clearHideTimer();
    this.balanceVisible = false;
    if (announce) {
      this._announcement = this.i18n.t('balance-hidden');
      this.dispatchEvent(
        new CustomEvent('fin-visibility-change', {
          detail: { visible: false },
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  /**
   * Toggles the balance visibility.
   */
  toggleBalance() {
    if (this.loading) {
      return;
    }
    if (this.balanceVisible) {
      this._hideBalance(true);
      return;
    }
    this.balanceVisible = true;
    this._announcement = this.i18n.t('balance-shown');
    this._scheduleHide();
    this.dispatchEvent(
      new CustomEvent('fin-visibility-change', {
        detail: { visible: true },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Selects or deselects the card.
   */
  toggleSelected() {
    if (this.loading) {
      return;
    }
    this.selected = !this.selected;
    this.dispatchEvent(
      new CustomEvent('fin-selected-change', {
        detail: { selected: this.selected },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Reconciles the timer with the visible state after updates.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  updated(changed) {
    super.updated(changed);
    if (changed.has('balanceVisible')) {
      if (this.balanceVisible) {
        this._scheduleHide();
      } else {
        this._clearHideTimer();
      }
    }
  }

  /**
   * Renders the card skeleton while loading.
   *
   * @returns {import('lit').TemplateResult}
   */
  renderSkeleton() {
    return html`
      <div class="card" part="card" aria-busy="true">
        <div class="skeleton" aria-hidden="true">
          <div class="skeleton-row" style="width: 40%"></div>
          <div class="skeleton-row" style="width: 25%"></div>
          <div class="skeleton-row" data-wide style="width: 60%"></div>
        </div>
      </div>
    `;
  }

  /**
   * Renders the card.
   *
   * @returns {import('lit').TemplateResult}
   */
  render() {
    if (this.loading) {
      return this.renderSkeleton();
    }

    const negative =
      this.balanceVisible &&
      String(this.balance ?? '')
        .trim()
        .startsWith('-');
    const toggleLabel = this.balanceVisible
      ? this.i18n.t('hide-balance')
      : this.i18n.t('show-balance');

    return html`
      <div class="card" part="card" role="group" aria-label=${this.accessibleName}>
        ${
          this.selectable
            ? html`
                <button
                  type="button"
                  class="select"
                  part="select"
                  aria-pressed=${this.selected ? 'true' : 'false'}
                  aria-label=${this.i18n.t('select')}
                  @click=${this.toggleSelected}
                ></button>
              `
            : nothing
        }

        <div class="header">
          <span class="icon" aria-hidden="true">
            <slot name="icon"></slot>
          </span>
          <span class="identity">
            <span class="name" part="name">${this.name}</span>
            <span class="type" part="type">${this.typeLabel}</span>
          </span>
        </div>

        <span class="number" part="number">${this.maskedNumber}</span>

        <div class="balance-row">
          <div class="balance-block">
            <span class="balance-label">${this.balanceLabel}</span>
            <span class="balance" part="balance" ?data-negative=${negative}>
              ${this.balanceText}
            </span>
          </div>
          <div class="actions">
            <slot name="actions"></slot>
            <button
              type="button"
              class="toggle"
              part="toggle"
              aria-pressed=${this.balanceVisible ? 'true' : 'false'}
              aria-label=${toggleLabel}
              @click=${this.toggleBalance}
            >
              ${toggleLabel}
            </button>
          </div>
        </div>
        <div class="visually-hidden" role="status" aria-live="polite">${this._announcement}</div>
      </div>
    `;
  }
}

if (!customElements.get('fin-account-card')) {
  customElements.define('fin-account-card', FinAccountCard);
}
