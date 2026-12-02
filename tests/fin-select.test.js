import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-select/fin-select.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

const OPTIONS = [
  { value: 'savings', label: 'Cuenta de ahorros' },
  { value: 'checking', label: 'Cuenta corriente' },
  { value: 'credit', label: 'Tarjeta de crédito', disabled: true },
];

/**
 * Mounts a fin-select and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<import('../src/components/fin-select/fin-select.js').FinSelect>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector('fin-select');
  await el.updateComplete;
  return el;
}

/**
 * Returns the internal native select.
 *
 * @param {import('../src/components/fin-select/fin-select.js').FinSelect} el
 * @returns {HTMLSelectElement}
 */
function selectOf(el) {
  return el.shadowRoot.querySelector('select');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-select: rendering', () => {
  it('renders options provided by property', async () => {
    const el = await mount(html`<fin-select label="Cuenta" .options=${OPTIONS}></fin-select>`);
    const options = selectOf(el).querySelectorAll('option');
    expect(options).toHaveLength(3);
    expect(options[0].textContent.trim()).toBe('Cuenta de ahorros');
  });

  it('renders options provided by slot', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta">
        <option value="savings">Ahorros</option>
        <option value="checking">Corriente</option>
      </fin-select>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    const options = selectOf(el).querySelectorAll('option');
    expect(options).toHaveLength(2);
    expect(options[1].textContent.trim()).toBe('Corriente');
  });

  it('keeps an initial value selected', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta" .options=${OPTIONS} value="checking"></fin-select>
    `);
    expect(selectOf(el).value).toBe('checking');
  });
});

describe('fin-select: value and events', () => {
  it('updates the value and emits fin-input and fin-change', async () => {
    const el = await mount(html`<fin-select label="Cuenta" .options=${OPTIONS}></fin-select>`);
    const inputs = [];
    const changes = [];
    el.addEventListener('fin-input', (event) => inputs.push(event.detail.value));
    el.addEventListener('fin-change', (event) => changes.push(event.detail.value));

    const select = selectOf(el);
    select.value = 'savings';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    select.dispatchEvent(new Event('blur'));

    expect(el.value).toBe('savings');
    expect(inputs).toEqual(['savings']);
    expect(changes).toEqual(['savings']);
  });

  it('selects an option with the keyboard', async () => {
    const el = await mount(html`<fin-select label="Cuenta" .options=${OPTIONS}></fin-select>`);
    const select = selectOf(el);
    select.focus();
    expect(el.shadowRoot.activeElement).toBe(select);

    select.value = 'checking';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe('checking');
  });
});

describe('fin-select: placeholder and validity', () => {
  it('shows a disabled placeholder option without value', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta" .options=${OPTIONS} placeholder="Elige"></fin-select>
    `);
    const first = selectOf(el).querySelector('option');
    expect(first.disabled).toBe(true);
    expect(first.value).toBe('');
    expect(first.textContent.trim()).toBe('Elige');
  });

  it('uses the default placeholder message when placeholder is empty', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta" .options=${OPTIONS} placeholder=""></fin-select>
    `);
    expect(selectOf(el).querySelector('option').textContent.trim()).toBe('Selecciona una opción');
  });

  it('translates the default placeholder to English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`
      <fin-select label="Account" .options=${OPTIONS} placeholder=""></fin-select>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(selectOf(el).querySelector('option').textContent.trim()).toBe('Select an option');
  });

  it('is invalid when required without a selection', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta" .options=${OPTIONS} placeholder="" required></fin-select>
    `);
    expect(el.checkValidity()).toBe(false);
  });

  it('is valid when required with a selection', async () => {
    const el = await mount(html`
      <fin-select label="Cuenta" .options=${OPTIONS} required value="savings"></fin-select>
    `);
    expect(el.checkValidity()).toBe(true);
  });

  it('renders disabled options as not selectable', async () => {
    const el = await mount(html`<fin-select label="Cuenta" .options=${OPTIONS}></fin-select>`);
    const credit = selectOf(el).querySelector('option[value="credit"]');
    expect(credit.disabled).toBe(true);
  });
});

describe('fin-select: form participation', () => {
  it('includes its value in FormData', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`
      <fin-select label="Cuenta" name="account" .options=${OPTIONS} value="savings"></fin-select>
    `);
    form.appendChild(el);

    const select = selectOf(el);
    select.value = 'savings';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;

    expect(new FormData(form).get('account')).toBe('savings');
  });
});

describe('fin-select: appearance and accessibility', () => {
  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount(html`
      <div>
        <fin-select label="Cuenta" .options=${OPTIONS} value="savings"></fin-select>
        <fin-select label="Otra" .options=${OPTIONS} error="Selecciona una cuenta"></fin-select>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount(html`
      <div>
        <fin-select label="Cuenta" .options=${OPTIONS} hint="Elige una" required></fin-select>
      </div>
    `);
    await expectNoViolations(document.body);
  });
});
