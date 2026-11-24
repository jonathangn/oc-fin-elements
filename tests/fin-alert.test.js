import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-alert/fin-alert.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';
import { getContrastRatio, getTokenValue } from './helpers/tokens.js';

const VARIANTS = ['info', 'success', 'warning', 'error'];

/**
 * Mounts content inside a main landmark.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {HTMLDivElement}
 */
function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  const container = document.createElement('div');
  main.appendChild(container);
  render(template, container);
  return container;
}

/**
 * Returns the first fin-alert in a container.
 *
 * @param {HTMLElement} container
 * @returns {import('../src/components/fin-alert/fin-alert.js').FinAlert}
 */
function alertOf(container) {
  return container.querySelector('fin-alert');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-alert: defaults and API', () => {
  it('renders as an info status with the given text', async () => {
    const container = mount(html`<fin-alert>Texto</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.variant).toBe('info');
    expect(el.dismissible).toBe(false);
    expect(el.textContent.trim()).toBe('Texto');
  });

  it('renders a heading when provided', async () => {
    const container = mount(html`<fin-alert heading="Aviso">Contenido</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="heading"]').textContent.trim()).toBe('Aviso');
  });
});

describe('fin-alert: roles', () => {
  it('uses role=alert for error', async () => {
    const container = mount(html`<fin-alert variant="error">Mal</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="container"]').getAttribute('role')).toBe('alert');
  });

  it('uses role=alert for warning', async () => {
    const container = mount(html`<fin-alert variant="warning">Cuidado</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="container"]').getAttribute('role')).toBe('alert');
  });

  it('uses role=status for info and success', async () => {
    const container = mount(html`
      <fin-alert variant="info">Info</fin-alert>
      <fin-alert variant="success">Bien</fin-alert>
    `);
    const alerts = [...container.querySelectorAll('fin-alert')];
    await Promise.all(alerts.map((el) => el.updateComplete));
    for (const el of alerts) {
      expect(el.shadowRoot.querySelector('[part="container"]').getAttribute('role')).toBe('status');
    }
  });
});

describe('fin-alert: not color-only', () => {
  it('shows a different icon per variant', async () => {
    const container = mount(html`
      ${VARIANTS.map((variant) => html`<fin-alert variant=${variant}>x</fin-alert>`)}
    `);
    const alerts = [...container.querySelectorAll('fin-alert')];
    await Promise.all(alerts.map((el) => el.updateComplete));

    const paths = alerts.map((el) => el.shadowRoot.querySelector('[part="icon"] svg').innerHTML);
    expect(new Set(paths).size).toBe(VARIANTS.length);
  });

  it('exposes the message type to assistive technology', async () => {
    const container = mount(html`<fin-alert variant="success">Guardado</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Éxito');
  });

  it('translates the type to English', async () => {
    document.documentElement.lang = 'en';
    const container = mount(html`<fin-alert variant="success">Saved</fin-alert>`);
    const el = alertOf(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Success');
  });
});

describe('fin-alert: dismissible', () => {
  it('emits fin-dismiss and hides when activated', async () => {
    const container = mount(html`<fin-alert dismissible>Texto</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;

    const handler = vi.fn();
    el.addEventListener('fin-dismiss', handler);
    el.shadowRoot.querySelector('[part="dismiss"]').click();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(el.hidden).toBe(true);
  });

  it('does not render a dismiss button unless dismissible', async () => {
    const container = mount(html`<fin-alert>Texto</fin-alert>`);
    const el = alertOf(container);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="dismiss"]')).toBeNull();
  });

  it('translates the dismiss label', async () => {
    document.documentElement.lang = 'en';
    const container = mount(html`<fin-alert dismissible>Text</fin-alert>`);
    const el = alertOf(container);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="dismiss"]').getAttribute('aria-label')).toBe(
      'Dismiss'
    );
  });
});

describe('fin-alert: appearance', () => {
  for (const theme of ['light', 'dark']) {
    it(`has no axe violations in the ${theme} theme`, async () => {
      applyTheme(theme);
      const container = mount(html`
        <div>
          ${VARIANTS.map(
            (variant) => html`<fin-alert variant=${variant} dismissible>${variant}</fin-alert>`
          )}
        </div>
      `);
      const alerts = [...container.querySelectorAll('fin-alert')];
      await Promise.all(alerts.map((el) => el.updateComplete));
      await expectNoViolations(document.body);
    });

    it(`meets AA contrast for every variant in the ${theme} theme`, async () => {
      applyTheme(theme);
      const container = mount(html`
        <div>${VARIANTS.map((variant) => html`<fin-alert variant=${variant}>x</fin-alert>`)}</div>
      `);
      const alerts = [...container.querySelectorAll('fin-alert')];
      await Promise.all(alerts.map((el) => el.updateComplete));

      const surface = getTokenValue('--fin-color-surface', theme);
      expect(surface).toMatch(/^rgb\(/);

      for (const el of alerts) {
        const box = el.shadowRoot.querySelector('[part="container"]');
        const styles = getComputedStyle(box);
        const ratio = getContrastRatio(styles.color, styles.backgroundColor);
        expect(ratio, `${el.variant} text in ${theme}: ${ratio}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
