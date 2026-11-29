import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, render } from 'lit';
import { userEvent } from 'vitest/browser';
import '../src/components/fin-stepper/fin-stepper.js';
import { catalog } from '../src/components/fin-stepper/messages.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

const STEPS = [
  { id: 'amount', label: 'Monto' },
  { id: 'destination', label: 'Destino' },
  { id: 'review', label: 'Revisión' },
];

/**
 * Mounts a stepper inside a main landmark and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<import('../src/components/fin-stepper/fin-stepper.js').FinStepper>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector('fin-stepper');
  await el.updateComplete;
  return el;
}

/**
 * Returns the rendered step elements in order.
 *
 * @param {import('../src/components/fin-stepper/fin-stepper.js').FinStepper} el
 * @returns {HTMLElement[]}
 */
function stepElements(el) {
  return [...el.shadowRoot.querySelectorAll('[part="step"]')];
}

/**
 * Returns the accessible text of a step, matching what a screen reader hears.
 * Text inside aria-hidden elements (the decorative indicator) is excluded.
 *
 * @param {HTMLElement} step
 * @returns {string}
 */
function stepText(step) {
  const clone = /** @type {HTMLElement} */ (step.cloneNode(true));
  for (const hidden of clone.querySelectorAll('[aria-hidden="true"]')) {
    hidden.remove();
  }
  return clone.textContent.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
}

/**
 * Returns the live region.
 *
 * @param {import('../src/components/fin-stepper/fin-stepper.js').FinStepper} el
 * @returns {HTMLElement}
 */
function liveRegion(el) {
  return el.shadowRoot.querySelector('[aria-live="polite"]');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
  vi.restoreAllMocks();
});

describe('fin-stepper: public API', () => {
  it('renders 3 steps with the first one current by default', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS}></fin-stepper>`);
    const steps = stepElements(el);
    expect(steps).toHaveLength(3);
    expect(steps.map((step) => step.dataset.state)).toEqual(['current', 'upcoming', 'upcoming']);
  });

  it('renders nothing when steps is empty', async () => {
    const el = await mount(html`<fin-stepper .steps=${[]}></fin-stepper>`);
    expect(el.shadowRoot.querySelector('nav')).toBeNull();
    expect(el.shadowRoot.querySelector('ol')).toBeNull();
    expect(el.shadowRoot.textContent.trim()).toBe('');
  });
});

describe('fin-stepper: derived states', () => {
  it('derives completed, current and upcoming from current=1 of 3', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    const steps = stepElements(el);
    expect(steps.map((step) => step.dataset.state)).toEqual(['completed', 'current', 'upcoming']);
  });

  it('uses a distinct indicator per state, not only color', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    const [completed, current, upcoming] = stepElements(el);
    const indicatorOf = (step) => step.querySelector('[part="indicator"]');

    expect(indicatorOf(completed).querySelector('svg')).not.toBeNull();
    expect(indicatorOf(current).textContent.trim()).toBe('2');
    expect(indicatorOf(upcoming).textContent.trim()).toBe('3');
    expect(indicatorOf(current).getAttribute('aria-hidden')).toBe('true');
  });

  it('marks exactly one step with aria-current="step"', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    expect(el.shadowRoot.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    expect(stepElements(el)[1].getAttribute('aria-current')).toBe('step');
  });
});

describe('fin-stepper: accessible names', () => {
  it('includes the translated state in each step name in Spanish', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    const [completed, current, upcoming] = stepElements(el).map(stepText);
    expect(completed).toBe('Monto, completado');
    expect(current).toBe('Destino, actual');
    expect(upcoming).toBe('Revisión, pendiente');
  });

  it('exposes the navigation with a translated accessible name', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS}></fin-stepper>`);
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe(
      'Progreso del flujo'
    );
  });

  it('prefers a consumer label for the navigation', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} label="Transferencia"></fin-stepper>`);
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('Transferencia');
  });
});

describe('fin-stepper: live region', () => {
  it('stays empty on first render', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${0}></fin-stepper>`);
    expect(liveRegion(el).textContent.trim()).toBe('');
  });

  it('announces "Paso 2 de 3" followed by the step label after advancing', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${0}></fin-stepper>`);
    el.current = 1;
    await el.updateComplete;
    expect(liveRegion(el).textContent).toBe('Paso 2 de 3: Destino');
  });

  it('does not announce when a re-render keeps the same current', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    el.steps = [...STEPS];
    await el.updateComplete;
    expect(liveRegion(el).textContent.trim()).toBe('');
  });
});

describe('fin-stepper: back navigation', () => {
  it('emits fin-step-select with index 0 and the id when a completed step is clicked', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${2}></fin-stepper>`);
    const events = [];
    el.addEventListener('fin-step-select', (event) => events.push(event.detail));

    stepElements(el)[0].click();
    await el.updateComplete;

    expect(events).toEqual([{ index: 0, id: 'amount' }]);
    expect(el.current).toBe(2);
  });

  it('emits a bubbling and composed event', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${2}></fin-stepper>`);
    const received = [];
    document.addEventListener('fin-step-select', (event) => received.push(event.detail));
    stepElements(el)[0].click();
    expect(received).toHaveLength(1);
  });

  it('is operable with Enter and Space on a completed step', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${2}></fin-stepper>`);
    const events = [];
    el.addEventListener('fin-step-select', (event) => events.push(event.detail));

    const button = stepElements(el)[0];
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');

    expect(events).toEqual([
      { index: 0, id: 'amount' },
      { index: 0, id: 'amount' },
    ]);
  });

  it('makes the current and upcoming steps non-interactive and not focusable', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${0}></fin-stepper>`);
    const events = [];
    el.addEventListener('fin-step-select', (event) => events.push(event.detail));
    const [, , upcoming] = stepElements(el);

    upcoming.click();
    await el.updateComplete;

    expect(events).toHaveLength(0);
    expect(upcoming.tagName).not.toBe('BUTTON');
    expect(upcoming.hasAttribute('tabindex')).toBe(false);
    expect(el.shadowRoot.querySelectorAll('button')).toHaveLength(0);
  });
});

describe('fin-stepper: out-of-range current', () => {
  it('clamps current="7" with 3 steps to the last step and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount(html`<fin-stepper .steps=${STEPS} current="7"></fin-stepper>`);
    const steps = stepElements(el);
    expect(steps[2].dataset.state).toBe('current');
    expect(el.current).toBe(7);
    expect(warn).toHaveBeenCalled();
    expect(warn.mock.calls[0][0]).toContain('fin-stepper');
  });

  it('clamps a negative current to the first step', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${-2}></fin-stepper>`);
    expect(stepElements(el)[0].dataset.state).toBe('current');
    expect(warn).toHaveBeenCalled();
  });
});

describe('fin-stepper: compact summary', () => {
  it('shows the summary and progress bar in a 320px container without horizontal scroll', async () => {
    document.body.style.width = '320px';
    let main = document.querySelector('main');
    if (!main) {
      main = document.createElement('main');
      document.body.appendChild(main);
    }
    main.style.width = '320px';
    render(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`, main);
    const el = main.querySelector('fin-stepper');
    await el.updateComplete;

    const summary = el.shadowRoot.querySelector('[part="summary"]');
    const progress = el.shadowRoot.querySelector('[part="progress"]');

    expect(getComputedStyle(summary).display).not.toBe('none');
    expect(progress).not.toBeNull();
    expect(summary.textContent).toContain('Paso 2 de 3');
    expect(el.clientWidth).toBeLessThanOrEqual(320);
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);

    document.body.style.width = '';
    main.style.width = '';
  });

  it('keeps the full list available to assistive technology when compact', async () => {
    let main = document.querySelector('main');
    if (!main) {
      main = document.createElement('main');
      document.body.appendChild(main);
    }
    main.style.width = '320px';
    render(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`, main);
    const el = main.querySelector('fin-stepper');
    await el.updateComplete;

    const list = el.shadowRoot.querySelector('ol');
    expect(list).not.toBeNull();
    expect(list.closest('[aria-hidden="true"]')).toBeNull();
    expect(list.getAttribute('aria-hidden')).toBeNull();
    expect(getComputedStyle(list).display).not.toBe('none');
    expect(stepElements(el)).toHaveLength(3);

    main.style.width = '';
  });

  it('shows the full list in a wide container', async () => {
    let main = document.querySelector('main');
    if (!main) {
      main = document.createElement('main');
      document.body.appendChild(main);
    }
    main.style.width = '800px';
    render(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`, main);
    const el = main.querySelector('fin-stepper');
    await el.updateComplete;

    expect(getComputedStyle(el.shadowRoot.querySelector('[part="summary"]')).display).toBe('none');
    expect(getComputedStyle(el.shadowRoot.querySelector('ol')).display).toBe('flex');

    main.style.width = '';
  });

  it('reveals the list when a keyboard user focuses a completed step', async () => {
    let main = document.querySelector('main');
    if (!main) {
      main = document.createElement('main');
      document.body.appendChild(main);
    }
    main.style.width = '320px';
    render(html`<fin-stepper .steps=${STEPS} .current=${2}></fin-stepper>`, main);
    const el = main.querySelector('fin-stepper');
    await el.updateComplete;

    const list = el.shadowRoot.querySelector('ol');
    const summary = el.shadowRoot.querySelector('[part="summary"]');
    expect(getComputedStyle(summary).display).not.toBe('none');

    const completed = el.shadowRoot.querySelector('button.step');
    completed.focus();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(el.shadowRoot.activeElement).toBe(completed);
    expect(getComputedStyle(list).position).toBe('static');
    expect(getComputedStyle(summary).display).toBe('none');
    expect(list.getBoundingClientRect().width).toBeGreaterThan(1);

    main.style.width = '';
  });

  it('renders the English summary "Step 2 of 3"', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="summary"]').textContent).toContain('Step 2 of 3');
  });
});

describe('fin-stepper: i18n', () => {
  it('defines the same keys in es and en', () => {
    const es = Object.keys(catalog.es).sort();
    const en = Object.keys(catalog.en).sort();
    expect(en).toEqual(es);
    expect(es).toEqual(['completed', 'current', 'nav-label', 'step-of', 'upcoming']);
  });

  it('interpolates the current and total in step-of', () => {
    expect(catalog.es['step-of']).toContain('{current}');
    expect(catalog.es['step-of']).toContain('{total}');
    expect(catalog.en['step-of']).toContain('{current}');
    expect(catalog.en['step-of']).toContain('{total}');
  });
});

describe('fin-stepper: appearance and accessibility', () => {
  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the compact mobile layout', async () => {
    applyTheme('light');
    let main = document.querySelector('main');
    if (!main) {
      main = document.createElement('main');
      document.body.appendChild(main);
    }
    main.style.width = '320px';
    render(html`<fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>`, main);
    const el = main.querySelector('fin-stepper');
    await el.updateComplete;

    await expectNoViolations(document.body);

    main.style.width = '';
  });

  it('shows a visible focus ring on completed steps', async () => {
    const el = await mount(html`<fin-stepper .steps=${STEPS} .current=${2}></fin-stepper>`);
    const button = stepElements(el)[0];
    button.focus();
    const styles = getComputedStyle(button);
    expect(button.matches(':focus-visible')).toBe(true);
    expect(styles.outlineWidth).toBe('2px');
  });
});
