import { LitElement, css, html, nothing } from 'lit';
import { visuallyHidden } from '../../core/a11y-styles.js';
import { FinMessages, isDev } from '../../core/i18n/messages-controller.js';
import { successIcon } from '../../core/icons.js';
import { catalog } from './messages.js';

/**
 * @summary Controlled progress indicator for a multi-step flow.
 *
 * The component derives every step state from `current`: earlier steps are
 * completed, the matching step is current and later steps are upcoming. It
 * never changes `current` itself: activating a completed step emits
 * `fin-step-select` and the consumer decides whether to navigate.
 *
 * @customElement fin-stepper
 *
 * @property {Array<{id: string, label: string}>} steps - Steps with an id and an already translated label. Default: `[]`.
 * @property {number} current - Zero-based index of the current step. Out-of-range values are clamped for display. Default: `0`.
 * @property {string} label - Accessible name of the navigation landmark; falls back to the translated `nav-label`.
 * @property {Record<string, string>} messages - Partial message overrides.
 *
 * @csspart list - The ordered list of steps.
 * @csspart step - One step, a button when completed and plain content otherwise.
 * @csspart indicator - The per-step marker: check for completed, highlighted number for current, muted number for upcoming.
 * @csspart label - The step label.
 * @csspart summary - The compact "Step N of M" summary shown in narrow containers.
 * @csspart progress - The progress bar inside the compact summary.
 *
 * @fires fin-step-select - When a completed step is activated, with `detail.index` and `detail.id`.
 */
export class FinStepper extends LitElement {
  static properties = {
    steps: { attribute: false },
    current: { type: Number },
    label: { type: String },
    messages: { attribute: false },
  };

  static styles = [
    visuallyHidden,
    css`
      :host {
        display: block;
        box-sizing: border-box;
        container-type: inline-size;
        font-family: var(--fin-font-family, system-ui, sans-serif);
        color: var(--fin-color-text);
      }

      :host([hidden]) {
        display: none;
      }

      .summary {
        display: flex;
        flex-direction: column;
        gap: var(--fin-spacing-xs);
        min-width: 0;
      }

      .summary-step {
        font-size: var(--fin-font-size-sm);
        color: var(--fin-color-text-subtle);
      }

      .summary-label {
        font-size: var(--fin-font-size-md);
        font-weight: var(--fin-font-weight-semibold);
        overflow-wrap: anywhere;
      }

      .progress {
        height: 0.25rem;
        margin-top: var(--fin-spacing-xs);
        background-color: var(--fin-color-border-subtle);
        border-radius: var(--fin-border-radius-full);
        overflow: hidden;
      }

      .progress-value {
        display: block;
        width: var(--fin-stepper-progress, 0%);
        height: 100%;
        background-color: var(--fin-color-primary);
      }

      .list {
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
        list-style: none;
      }

      /*
       * The list is clipped, not hidden, so screen readers keep the semantics.
       * Clipping alone would leave the completed-step buttons focusable while
       * invisible, so focus reveals the list instead of putting the keyboard
       * focus on a 1px element.
       */
      .list:focus-within {
        position: static;
        width: auto;
        height: auto;
        margin: 0;
        padding: 0;
        overflow: visible;
        clip: auto;
        clip-path: none;
        white-space: normal;
        display: flex;
        flex-wrap: wrap;
        gap: var(--fin-spacing-md);
      }

      nav:has(.list:focus-within) .summary {
        display: none;
      }

      @container (min-width: 30rem) {
        .summary {
          display: none;
        }

        .list {
          position: static;
          width: auto;
          height: auto;
          margin: 0;
          padding: 0;
          overflow: visible;
          clip: auto;
          clip-path: none;
          white-space: normal;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          gap: var(--fin-spacing-md);
        }
      }

      .step {
        display: inline-flex;
        align-items: center;
        gap: var(--fin-spacing-sm);
        min-width: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
      }

      button.step {
        cursor: pointer;
      }

      button.step:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
        border-radius: var(--fin-border-radius-sm);
      }

      .indicator {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        border: var(--fin-border-width-sm) solid var(--fin-color-border-subtle);
        border-radius: var(--fin-border-radius-full);
        font-size: var(--fin-font-size-sm);
        font-weight: var(--fin-font-weight-regular);
        color: var(--fin-color-text-subtle);
        box-sizing: border-box;
      }

      .indicator svg {
        display: block;
        width: 1rem;
        height: 1rem;
      }

      [data-state='completed'] .indicator {
        border-color: var(--fin-color-success-border);
        background-color: var(--fin-color-success-surface);
        color: var(--fin-color-success-text);
      }

      [data-state='current'] .indicator {
        border-width: var(--fin-border-width-md);
        border-color: var(--fin-color-primary);
        background-color: var(--fin-color-primary);
        color: var(--fin-color-primary-text);
        font-weight: var(--fin-font-weight-bold);
      }

      .label {
        min-width: 0;
        font-size: var(--fin-font-size-sm);
        overflow-wrap: anywhere;
      }

      [data-state='current'] .label {
        font-weight: var(--fin-font-weight-semibold);
      }

      [data-state='upcoming'] .label {
        color: var(--fin-color-text-subtle);
      }
    `,
  ];

  constructor() {
    super();
    /** @type {Array<{id: string, label: string}>} */
    this.steps = [];
    this.current = 0;
    /** @type {string|undefined} */
    this.label = undefined;
    /** @type {Record<string, string>|undefined} */
    this.messages = undefined;
    /** @private */
    this._clampedCurrent = 0;
    /** @private */
    this._previousCurrent = 0;
    /** @private */
    this._hasRendered = false;
    /** @private */
    this._announcement = '';
    this.i18n = new FinMessages(this, {
      component: 'fin-stepper',
      catalog,
      getMessages: () => this.messages,
    });
  }

  /**
   * Steps actually rendered, ignoring non-array values.
   *
   * @returns {Array<{id: string, label: string}>}
   * @private
   */
  get _steps() {
    return Array.isArray(this.steps) ? this.steps : [];
  }

  /**
   * Accessible name of the navigation landmark.
   *
   * @returns {string}
   * @private
   */
  get _navLabel() {
    return this.label || this.i18n.t('nav-label');
  }

  /**
   * "Step N of M" summary for the current step.
   *
   * @returns {string}
   * @private
   */
  get _stepOf() {
    return this.i18n.t('step-of', {
      current: this._clampedCurrent + 1,
      total: this._steps.length,
    });
  }

  /**
   * Clamps `current` for display and prepares the live announcement before the
   * render that shows the new step.
   *
   * @param {Map<PropertyKey, unknown>} changed
   */
  willUpdate(changed) {
    super.willUpdate(changed);
    const total = this._steps.length;
    const requested = Number(this.current);
    const finite = Number.isFinite(requested) ? Math.trunc(requested) : 0;
    const clamped = total === 0 ? 0 : Math.min(Math.max(finite, 0), total - 1);

    if (
      total > 0 &&
      finite !== clamped &&
      (!this._hasRendered || changed.has('current') || changed.has('steps'))
    ) {
      this._warnOutOfRange(requested, clamped, total);
    }

    this._clampedCurrent = clamped;

    if (
      this._hasRendered &&
      total > 0 &&
      changed.has('current') &&
      clamped !== this._previousCurrent
    ) {
      this._announcement = `${this._stepOf}: ${this._steps[clamped].label}`;
    }
  }

  /**
   * Records the rendered index so a later `current` change is announced.
   */
  updated() {
    super.updated();
    this._hasRendered = true;
    this._previousCurrent = this._clampedCurrent;
  }

  /**
   * Warns in development when the consumer passes an index outside the steps.
   *
   * @param {number} requested
   * @param {number} clamped
   * @param {number} total
   * @private
   */
  _warnOutOfRange(requested, clamped, total) {
    if (!isDev()) {
      return;
    }
    console.warn(
      `[fin-elements] fin-stepper: "current" (${requested}) is out of range for ${total} steps; ` +
        `showing index ${clamped}.`
    );
  }

  /**
   * Derived state of one step.
   *
   * @param {number} index
   * @returns {'completed'|'current'|'upcoming'}
   * @private
   */
  _stateOf(index) {
    if (index < this._clampedCurrent) {
      return 'completed';
    }
    return index === this._clampedCurrent ? 'current' : 'upcoming';
  }

  /**
   * Emits `fin-step-select` for a completed step.
   *
   * @param {number} index
   * @private
   */
  _selectStep(index) {
    const step = this._steps[index];
    if (!step || this._stateOf(index) !== 'completed') {
      return;
    }
    this.dispatchEvent(
      new CustomEvent('fin-step-select', {
        detail: { index, id: step.id },
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * Renders one step: a button when completed, plain content otherwise.
   *
   * @param {{id: string, label: string}} step
   * @param {number} index
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderStep(step, index) {
    const state = this._stateOf(index);
    const content = html`<span class="indicator" part="indicator" aria-hidden="true"
        >${state === 'completed' ? successIcon : index + 1}</span
      ><span class="label" part="label">${step.label}</span
      ><span class="visually-hidden">, ${this.i18n.t(state)}</span>`;

    if (state === 'completed') {
      return html`
        <li>
          <button
            type="button"
            class="step"
            part="step"
            data-state="completed"
            @click=${() => this._selectStep(index)}
          >
            ${content}
          </button>
        </li>
      `;
    }

    return html`
      <li>
        <span
          class="step"
          part="step"
          data-state=${state}
          aria-current=${state === 'current' ? 'step' : nothing}
          >${content}</span
        >
      </li>
    `;
  }

  /**
   * Renders the compact summary used in narrow containers.
   *
   * @returns {import('lit').TemplateResult}
   * @private
   */
  _renderSummary() {
    const total = this._steps.length;
    const percent = total === 0 ? 0 : ((this._clampedCurrent + 1) / total) * 100;
    return html`
      <div class="summary" part="summary" aria-hidden="true">
        <span class="summary-step">${this._stepOf}</span>
        <span class="summary-label">${this._steps[this._clampedCurrent]?.label ?? ''}</span>
        <div class="progress" part="progress">
          <span class="progress-value" style=${`--fin-stepper-progress: ${percent}%`}></span>
        </div>
      </div>
    `;
  }

  /**
   * Renders the navigation, or nothing when there are no steps.
   *
   * @returns {import('lit').TemplateResult|typeof nothing}
   */
  render() {
    if (this._steps.length === 0) {
      return nothing;
    }

    return html`
      <nav aria-label=${this._navLabel}>
        ${this._renderSummary()}
        <ol class="list" part="list">
          ${this._steps.map((step, index) => this._renderStep(step, index))}
        </ol>
      </nav>
      <div class="visually-hidden" aria-live="polite">${this._announcement}</div>
    `;
  }
}

if (!customElements.get('fin-stepper')) {
  customElements.define('fin-stepper', FinStepper);
}
