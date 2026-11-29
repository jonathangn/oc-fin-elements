import { LitElement, css, html, nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { visuallyHidden } from '../../core/a11y-styles.js';
import { FinMessages } from '../../core/i18n/messages-controller.js';
import { dayKey, formatDate, formatSignedMoney, groupLabel } from '../../core/format/date.js';
import { formatMoney } from '../../core/format/money.js';
import '../fin-alert/fin-alert.js';
import '../fin-button/fin-button.js';
import { catalog } from './messages.js';

/** @type {import('lit').TemplateResult} */
const incomeIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 4v14" />
    <path d="m6 12 6 6 6-6" />
  </svg>
`;

/** @type {import('lit').TemplateResult} */
const expenseIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 20V6" />
    <path d="m6 12 6-6 6 6" />
  </svg>
`;

/**
 * Maps a transaction status to its message key, or an empty string when no
 * label should be shown.
 *
 * @param {string|undefined} status
 * @returns {string}
 */
function statusKey(status) {
  if (status === 'pending') {
    return 'status-pending';
  }
  if (status === 'failed') {
    return 'status-failed';
  }
  return '';
}

/**
 * @summary Banking movement list grouped by day, with loading, empty and error
 * states and an optional selectable mode.
 *
 * Consecutive movements of the same day share a group with a heading taken from
 * `date-format.groupLabel` ("Hoy", "Ayer" or the long date). The received order
 * is kept: a day change always opens a new group. Amounts are always signed
 * (`+`/`−`) and paired with a direction icon and a visually hidden income/expense
 * word, so the meaning never depends on color alone.
 *
 * Exclusive states, in priority order: `loading` > `error` > empty > list.
 *
 * **Limit:** renders up to 200 movements without virtualization. The grouping is
 * computed in `willUpdate` and the rows are rendered with Lit's `repeat`
 * directive keyed by `id`.
 *
 * @customElement fin-transaction-list
 *
 * @property {{id: string, description: string, amount: string, date: string, status?: string}[]} transactions - Movements, in display order. `amount` is a signed decimal string.
 * @property {string} currency - ISO currency code. Default: the library default (`COP`).
 * @property {string} locale - Formatting locale. Default: the library default (`es-CO`).
 * @property {string} timeZone - Time zone for dates that include a time.
 * @property {boolean} loading - Shows skeleton rows instead of the list. Reflected.
 * @property {string} error - Already-translated error text; shows the error state. Reflected.
 * @property {boolean} selectable - Renders each row as a button. Reflected.
 * @property {number} skeletonCount - Skeleton rows shown while loading. Default: 5.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @attribute {string} time-zone - Reflects the `timeZone` property.
 * @attribute {number} skeleton-count - Reflects the `skeletonCount` property.
 *
 * @slot empty - Replaces the default empty message.
 * @slot error - Replaces the error text inside the alert.
 *
 * @csspart list - The state/list wrapper.
 * @csspart group - A day group (`<section>`).
 * @csspart group-heading - The group heading (`<h3>`).
 * @csspart item - A movement row (`<li>`).
 * @csspart description - The movement description.
 * @csspart amount - The signed formatted amount.
 * @csspart date - The movement date.
 * @csspart status - The pending/failed label.
 *
 * @fires fin-transaction-select - When a selectable row is activated, with `detail.transaction`.
 * @fires fin-retry - When the retry button is activated.
 */
export class FinTransactionList extends LitElement {
  static properties = {
    transactions: { attribute: false },
    currency: { type: String },
    locale: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    loading: { type: Boolean, reflect: true },
    error: { type: String, reflect: true },
    selectable: { type: Boolean, reflect: true },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    messages: { attribute: false },
  };

  static styles = [
    visuallyHidden,
    css`
      :host {
        display: block;
        container-type: inline-size;
        font-family: var(--fin-font-family, system-ui, sans-serif);
        color: var(--fin-color-text);
      }

      :host([hidden]) {
        display: none;
      }

      .list {
        min-width: 0;
      }

      .skeleton {
        display: grid;
        gap: var(--fin-spacing-xs);
      }

      .skeleton-row {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--fin-spacing-sm);
        padding: var(--fin-spacing-sm);
      }

      .skeleton-bar {
        height: 0.875rem;
        border-radius: var(--fin-border-radius-sm);
        background-color: var(--fin-color-disabled-surface);
      }

      .skeleton-bar[data-icon] {
        width: 2rem;
        height: 2rem;
        border-radius: var(--fin-border-radius-full);
      }

      .skeleton-bar[data-amount] {
        width: 5rem;
      }

      .skeleton-bar[data-short] {
        width: 40%;
      }

      @media (prefers-reduced-motion: no-preference) {
        .skeleton-bar {
          animation: fin-transaction-list-pulse 1500ms ease-in-out infinite;
        }
      }

      @keyframes fin-transaction-list-pulse {
        50% {
          opacity: 0.55;
        }
      }

      .group {
        content-visibility: auto;
        contain-intrinsic-size: auto 4rem;
      }

      .group-heading {
        margin: var(--fin-spacing-md) 0 var(--fin-spacing-xs);
        font-size: var(--fin-font-size-sm);
        font-weight: var(--fin-font-weight-semibold);
        color: var(--fin-color-text-subtle);
      }

      .group:first-child .group-heading {
        margin-top: 0;
      }

      .items {
        display: grid;
        gap: var(--fin-spacing-xs);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .item {
        min-width: 0;
      }

      .row {
        position: relative;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-template-areas:
          'icon description amount'
          'icon meta amount';
        align-items: center;
        column-gap: var(--fin-spacing-sm);
        row-gap: var(--fin-spacing-xs);
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        padding: var(--fin-spacing-sm);
        border: var(--fin-border-width-sm) solid transparent;
        border-radius: var(--fin-border-radius-md);
        background-color: transparent;
        color: var(--fin-color-text);
        font: inherit;
        text-align: start;
      }

      button.row {
        cursor: pointer;
      }

      button.row:hover {
        background-color: var(--fin-color-surface-subtle);
      }

      button.row:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }

      .direction {
        grid-area: icon;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        border-radius: var(--fin-border-radius-full);
        background-color: var(--fin-color-surface-subtle);
        color: var(--fin-color-text-subtle);
      }

      .direction svg {
        display: block;
        width: 1rem;
        height: 1rem;
      }

      .description {
        grid-area: description;
        align-self: end;
        font-weight: var(--fin-font-weight-medium);
        overflow-wrap: anywhere;
      }

      .meta {
        grid-area: meta;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--fin-spacing-xs) var(--fin-spacing-sm);
        align-self: start;
        font-size: var(--fin-font-size-sm);
        color: var(--fin-color-text-subtle);
      }

      .amount {
        grid-area: amount;
        justify-self: end;
        font-variant-numeric: tabular-nums;
        font-weight: var(--fin-font-weight-semibold);
        white-space: nowrap;
      }

      .status {
        display: inline-flex;
        align-items: center;
        padding: 0 var(--fin-spacing-xs);
        border-radius: var(--fin-border-radius-sm);
        background-color: var(--fin-color-surface-subtle);
        color: var(--fin-color-hint);
        font-size: var(--fin-font-size-xs);
        font-weight: var(--fin-font-weight-medium);
      }

      @container (max-width: 20rem) {
        .row {
          grid-template-columns: auto minmax(0, 1fr);
          grid-template-areas:
            'icon description'
            'icon meta'
            'icon amount';
        }

        .amount {
          justify-self: start;
        }
      }

      .empty {
        margin: 0;
        padding: var(--fin-spacing-lg);
        border-radius: var(--fin-border-radius-md);
        background-color: var(--fin-color-surface-subtle);
        color: var(--fin-color-text-subtle);
        text-align: center;
      }

      .error {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--fin-spacing-sm);
      }
    `,
  ];

  constructor() {
    super();
    /** @type {{id: string, description: string, amount: string, date: string, status?: string}[]} */
    this.transactions = [];
    /** @type {string|undefined} */
    this.currency = undefined;
    /** @type {string|undefined} */
    this.locale = undefined;
    /** @type {string|undefined} */
    this.timeZone = undefined;
    this.loading = false;
    /** @type {string|undefined} */
    this.error = undefined;
    this.selectable = false;
    this.skeletonCount = 5;
    /** @type {Record<string, string>|undefined} */
    this.messages = undefined;
    /**
     * Groups of consecutive same-day movements.
     *
     * @type {{key: string, dayKey: string, label: string, transactions: object[]}[]}
     * @private
     */
    this._groups = [];
    this.i18n = new FinMessages(this, {
      component: 'fin-transaction-list',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Recomputes the day groups only when the data or the date formatting
   * inputs change.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  willUpdate(changed) {
    if (changed.has('transactions') || changed.has('locale') || changed.has('timeZone')) {
      this._groups = this._buildGroups();
    }
  }

  /**
   * Groups consecutive movements that fall on the same day, keeping the
   * received order and opening a new group on every day change.
   *
   * @returns {{key: string, dayKey: string, label: string, transactions: object[]}[]}
   * @private
   */
  _buildGroups() {
    /** @type {{key: string, dayKey: string, label: string, transactions: object[]}[]} */
    const groups = [];
    const options = { locale: this.locale, timeZone: this.timeZone };
    const transactions = Array.isArray(this.transactions) ? this.transactions : [];
    for (const transaction of transactions) {
      const key = dayKey(transaction.date, options);
      const last = groups.at(-1);
      if (last && last.dayKey === key) {
        last.transactions.push(transaction);
        continue;
      }
      groups.push({
        key: `${groups.length}:${key}`,
        dayKey: key,
        label: groupLabel(transaction.date, options),
        transactions: [transaction],
      });
    }
    return groups;
  }

  /**
   * Formats an amount for display, keeping its explicit sign.
   *
   * @param {{amount: string}} transaction
   * @returns {string}
   * @private
   */
  _signedAmount(transaction) {
    return formatSignedMoney(transaction.amount, {
      locale: this.locale,
      currency: this.currency,
    });
  }

  /**
   * Formats the absolute amount used inside the accessible sentence, where the
   * direction is already carried by the type word.
   *
   * @param {{amount: string}} transaction
   * @returns {string}
   * @private
   */
  _absoluteAmount(transaction) {
    const numeric = Number(transaction.amount);
    return formatMoney(Number.isFinite(numeric) ? Math.abs(numeric) : transaction.amount, {
      locale: this.locale,
      currency: this.currency,
    });
  }

  /**
   * Builds the one-sentence accessible name of a row.
   *
   * @param {{description: string, amount: string, date: string}} transaction
   * @param {string} typeLabel
   * @returns {string}
   * @private
   */
  _rowLabel(transaction, typeLabel) {
    return this.i18n.t('row-label', {
      description: transaction.description,
      type: typeLabel,
      amount: this._absoluteAmount(transaction),
      date: formatDate(transaction.date, { locale: this.locale, timeZone: this.timeZone }),
    });
  }

  /**
   * Emits `fin-transaction-select` with the received movement object.
   *
   * @param {object} transaction
   * @private
   */
  _select(transaction) {
    this.dispatchEvent(
      new CustomEvent('fin-transaction-select', {
        detail: { transaction },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Emits `fin-retry`.
   *
   * @private
   */
  _retry() {
    this.dispatchEvent(new CustomEvent('fin-retry', { bubbles: true, composed: true }));
  }

  /**
   * Renders the skeleton rows shown while loading.
   *
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderSkeleton() {
    const count = Number(this.skeletonCount);
    const rows = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
    return html`
      <div class="skeleton" aria-hidden="true">
        ${Array.from(
          { length: rows },
          () => html`
            <div class="skeleton-row">
              <span class="skeleton-bar" data-icon></span>
              <span class="skeleton-bar" data-short></span>
              <span class="skeleton-bar" data-amount></span>
            </div>
          `
        )}
      </div>
    `;
  }

  /**
   * Renders a movement row, as a button when selectable and as plain text
   * otherwise.
   *
   * @param {{id: string, description: string, amount: string, date: string, status?: string}} transaction
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderRow(transaction) {
    const expense = Number(transaction.amount) < 0;
    const typeLabel = this.i18n.t(expense ? 'type-expense' : 'type-income');
    const label = statusKey(transaction.status);
    const statusLabel = label ? this.i18n.t(label) : '';
    const dateText = formatDate(transaction.date, {
      locale: this.locale,
      timeZone: this.timeZone,
    });

    // The literal spaces keep the visible text a contiguous match for axe's
    // label-content-name-mismatch rule; CSS grid ignores whitespace-only text.
    const content = html`
      <span class="direction" aria-hidden="true">${expense ? expenseIcon : incomeIcon}</span>
      <span class="description" part="description">${transaction.description}</span>
      <span class="visually-hidden">${typeLabel}</span>
      <span class="amount" part="amount">${this._signedAmount(transaction)}</span>
      <span class="meta">
        <span class="date" part="date">${dateText}</span>
        ${statusLabel ? html` <span class="status" part="status">${statusLabel}</span>` : nothing}
      </span>
    `;

    return html`
      <li class="item" part="item">
        ${
          this.selectable
            ? html`
                <button
                  type="button"
                  class="row"
                  aria-label=${
                    statusLabel
                      ? `${this._rowLabel(transaction, typeLabel)}, ${statusLabel}`
                      : this._rowLabel(transaction, typeLabel)
                  }
                  @click=${() => this._select(transaction)}
                >
                  ${content}
                </button>
              `
            : html`<div class="row">${content}</div>`
        }
      </li>
    `;
  }

  /**
   * Renders a day group.
   *
   * @param {{key: string, label: string, transactions: object[]}} group
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderGroup(group) {
    return html`
      <section class="group" part="group">
        <h3 class="group-heading" part="group-heading">${group.label}</h3>
        <ul class="items" role="list">
          ${repeat(
            group.transactions,
            (transaction) => transaction.id,
            (transaction) => this._renderRow(transaction)
          )}
        </ul>
      </section>
    `;
  }

  /**
   * Renders the current exclusive state or the grouped list.
   *
   * @returns {import('lit').TemplateResult}
   */
  render() {
    if (this.loading) {
      return html`
        <div class="list" part="list" aria-busy="true">
          ${this._renderSkeleton()}
          <div class="visually-hidden" role="status" aria-live="polite">
            ${this.i18n.t('loading')}
          </div>
        </div>
      `;
    }

    if (this.error) {
      return html`
        <div class="list" part="list">
          <div class="error">
            <fin-alert variant="error">
              <slot name="error">${this.error}</slot>
            </fin-alert>
            <fin-button variant="secondary" @click=${this._retry}>
              ${this.i18n.t('retry')}
            </fin-button>
          </div>
        </div>
      `;
    }

    if (!Array.isArray(this.transactions) || this.transactions.length === 0) {
      return html`
        <div class="list" part="list">
          <div class="empty"><slot name="empty">${this.i18n.t('empty')}</slot></div>
        </div>
      `;
    }

    return html`
      <div class="list" part="list">
        ${repeat(
          this._groups,
          (group) => group.key,
          (group) => this._renderGroup(group)
        )}
      </div>
    `;
  }
}

if (!customElements.get('fin-transaction-list')) {
  customElements.define('fin-transaction-list', FinTransactionList);
}
