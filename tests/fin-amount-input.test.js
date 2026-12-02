import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-amount-input/fin-amount-input.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

/**
 * Mounts a fin-amount-input and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<import('../src/components/fin-amount-input/fin-amount-input.js').FinAmountInput>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector('fin-amount-input');
  await el.updateComplete;
  return el;
}

/**
 * Returns the internal input.
 *
 * @param {import('../src/components/fin-amount-input/fin-amount-input.js').FinAmountInput} el
 * @returns {HTMLInputElement}
 */
function inputOf(el) {
  return el.shadowRoot.querySelector('input');
}

/**
 * Types a value into the internal input.
 *
 * @param {import('../src/components/fin-amount-input/fin-amount-input.js').FinAmountInput} el
 * @param {string} value
 */
async function type(el, value) {
  const input = inputOf(el);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

/**
 * Blurs the internal input.
 *
 * @param {import('../src/components/fin-amount-input/fin-amount-input.js').FinAmountInput} el
 */
async function blur(el) {
  inputOf(el).dispatchEvent(new Event('blur'));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-amount-input: defaults', () => {
  it('renders an empty field with the label and COP by default', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    expect(el.formatConfig).toEqual({ locale: 'es-CO', currency: 'COP' });
    expect(inputOf(el).value).toBe('');
    expect(el.shadowRoot.querySelector('label').textContent.trim()).toBe('Monto');
  });

  it('shows the currency symbol as a visual prefix', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    const prefix = el.shadowRoot.querySelector('[part="currency"]');
    expect(prefix.textContent.trim()).toBe('$');
    expect(prefix.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses numeric keyboard settings for COP and decimal for USD', async () => {
    const cop = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    expect(inputOf(cop).getAttribute('inputmode')).toBe('numeric');
    expect(inputOf(cop).getAttribute('autocomplete')).toBe('off');

    const usd = await mount(
      html`<fin-amount-input label="Amount" currency="USD" locale="en-US"></fin-amount-input>`
    );
    expect(inputOf(usd).getAttribute('inputmode')).toBe('decimal');
  });
});

describe('fin-amount-input: formatting while typing', () => {
  it('formats thousands and keeps the raw value', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    await type(el, '1250000');
    expect(inputOf(el).value).toBe('1.250.000');
    expect(el.value).toBe('1250000');
  });

  it('ignores letters', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    await type(el, '12a3');
    expect(inputOf(el).value).toBe('123');
    expect(el.value).toBe('123');
  });

  it('limits decimals to the currency', async () => {
    const el = await mount(
      html`<fin-amount-input label="Amount" currency="USD" locale="en-US"></fin-amount-input>`
    );
    await type(el, '10.555');
    expect(el.value).toBe('10.55');
    expect(inputOf(el).value).toBe('10.55');
  });

  it('accepts a pasted value with a symbol', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    await type(el, '$ 1.250.000');
    expect(el.value).toBe('1250000');
  });
});

describe('fin-amount-input: caret', () => {
  it('keeps the caret next to an inserted digit in the middle', async () => {
    const el = await mount(
      html`<fin-amount-input label="Monto" value="1250000"></fin-amount-input>`
    );
    const input = inputOf(el);
    expect(input.value).toBe('1.250.000');

    // Insert a digit after "1.2" (position 3 in "1.250.000").
    input.value = '1.290.000';
    input.setSelectionRange(4, 4);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(el.value).toBe('1290000');
    expect(inputOf(el).value).toBe('1.290.000');
    // Caret sits right after the inserted digit.
    expect(inputOf(el).selectionStart).toBe(4);
  });

  it('keeps the caret after deleting with Backspace', async () => {
    const el = await mount(
      html`<fin-amount-input label="Monto" value="1250000"></fin-amount-input>`
    );
    const input = inputOf(el);
    // The user deleted the last digit, leaving 125000. A real Backspace leaves
    // the caret before the removed character, so the value has 6 digits.
    input.value = '125000';
    input.setSelectionRange(6, 6);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(el.value).toBe('125000');
    expect(inputOf(el).value).toBe('125.000');
    // The caret stays at the end of the six remaining digits.
    expect(inputOf(el).selectionStart).toBe(7);
  });
});

describe('fin-amount-input: validation', () => {
  it('requires a value when required', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" required></fin-amount-input>`);
    await blur(el);
    expect(el.checkValidity()).toBe(false);
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain('Ingresa un monto');
  });

  it('rejects zero', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    await type(el, '0');
    await blur(el);
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain('mayor que cero');
  });

  it('rejects a value above the maximum and formats the limit', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" max="500000"></fin-amount-input>`);
    await type(el, '600000');
    await blur(el);

    const error = el.shadowRoot.querySelector('.field-error').textContent;
    expect(error).toContain('máximo');
    expect(error).toContain('500.000');
    expect(el.checkValidity()).toBe(false);
  });

  it('rejects a value below the minimum', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" min="10000"></fin-amount-input>`);
    await type(el, '5000');
    await blur(el);
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain('mínimo');
  });

  it('gives priority to the consumer error', async () => {
    const el = await mount(
      html`<fin-amount-input label="Monto" error="El monto supera tu saldo"></fin-amount-input>`
    );
    await type(el, '0');
    await blur(el);
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain(
      'El monto supera tu saldo'
    );
  });

  it('clears the internal error after a correction', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" max="500000"></fin-amount-input>`);
    await type(el, '600000');
    await blur(el);
    expect(el.shadowRoot.querySelector('.field-error')).not.toBeNull();

    await type(el, '400000');
    expect(el.shadowRoot.querySelector('.field-error')).toBeNull();
  });

  it('translates the maximum error to English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(
      html`<fin-amount-input
        label="Amount"
        max="500"
        locale="en-US"
        currency="USD"
      ></fin-amount-input>`
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await type(el, '600');
    await blur(el);
    const error = el.shadowRoot.querySelector('.field-error');
    expect(error).not.toBeNull();
    expect(error.textContent).toContain('maximum');
  });
});

describe('fin-amount-input: events and form', () => {
  it('emits numericValue alongside the raw value', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    const events = [];
    el.addEventListener('fin-input', (event) => events.push(event.detail));

    await type(el, '1250');

    expect(events.at(-1)).toEqual({ value: '1250', numericValue: 1250 });
  });

  it('emits fin-change with numericValue on blur', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    const events = [];
    el.addEventListener('fin-change', (event) => events.push(event.detail));

    await type(el, '1250');
    await blur(el);

    expect(events).toHaveLength(1);
    expect(events[0].numericValue).toBe(1250);
  });

  it('exposes valueAsNumber', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" value="1250"></fin-amount-input>`);
    expect(el.valueAsNumber).toBe(1250);
  });

  it('returns null valueAsNumber when empty', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    expect(el.valueAsNumber).toBeNull();
  });

  it('reformats when the currency changes without altering value', async () => {
    const el = await mount(html`<fin-amount-input label="Monto" value="1250"></fin-amount-input>`);
    expect(inputOf(el).value).toBe('1.250');

    el.currency = 'USD';
    el.locale = 'en-US';
    await el.updateComplete;

    expect(inputOf(el).value).toBe('1,250');
    expect(el.value).toBe('1250');
  });

  it('submits the unformatted value in FormData', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-amount-input label="Monto" name="amount"></fin-amount-input>`);
    form.appendChild(el);

    await type(el, '1250000');
    expect(new FormData(form).get('amount')).toBe('1250000');
  });
});

describe('fin-amount-input: accessibility', () => {
  it('includes the currency name in the description', async () => {
    const el = await mount(html`<fin-amount-input label="Monto"></fin-amount-input>`);
    const ids = inputOf(el).getAttribute('aria-describedby').split(' ').filter(Boolean);
    const texts = ids.map((id) => el.shadowRoot.getElementById(id)?.textContent ?? '');
    expect(texts.join(' ').toLowerCase()).toContain('peso');
  });

  it('keeps the hint in the description as well', async () => {
    const el = await mount(
      html`<fin-amount-input label="Monto" hint="Máximo 500.000"></fin-amount-input>`
    );
    const ids = inputOf(el).getAttribute('aria-describedby').split(' ');
    const joined = ids.map((id) => el.shadowRoot.getElementById(id)?.textContent ?? '').join(' ');
    expect(joined).toContain('Máximo 500.000');
    expect(joined.toLowerCase()).toContain('peso');
  });

  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount(html`
      <div>
        <fin-amount-input label="Monto" hint="Máximo 500.000" value="125000"></fin-amount-input>
        <fin-amount-input
          label="Otro"
          max="500000"
          value="600000"
          error="Monto inválido"
        ></fin-amount-input>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount(html`<fin-amount-input label="Monto" required></fin-amount-input>`);
    await expectNoViolations(document.body);
  });
});
