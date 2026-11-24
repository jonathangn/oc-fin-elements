import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-input/fin-input.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

/**
 * Mounts a fin-input and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @param {string} [selector] Element to return from the rendered template.
 * @returns {Promise<import('../src/components/fin-input/fin-input.js').FinInput>}
 */
async function mount(template, selector = 'fin-input') {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector(selector);
  await el.updateComplete;
  return el;
}

/**
 * Returns the internal input.
 *
 * @param {import('../src/components/fin-input/fin-input.js').FinInput} el
 * @returns {HTMLInputElement}
 */
function inputOf(el) {
  return el.shadowRoot.querySelector('input');
}

/**
 * Types a value into the internal input, firing a composed input event.
 *
 * @param {import('../src/components/fin-input/fin-input.js').FinInput} el
 * @param {string} value
 */
async function type(el, value) {
  const input = inputOf(el);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-input: public API', () => {
  it('renders a text input with a label by default', async () => {
    const el = await mount(html`<fin-input label="Nombre"></fin-input>`);
    expect(inputOf(el).type).toBe('text');
    expect(el.shadowRoot.querySelector('label').textContent.trim()).toBe('Nombre');
  });

  it('reflects value into the native input', async () => {
    const el = await mount(html`<fin-input label="Nombre" value="Ana"></fin-input>`);
    expect(inputOf(el).value).toBe('Ana');
  });

  it('propagates native attributes', async () => {
    const el = await mount(html`
      <fin-input
        label="Teléfono"
        inputmode="numeric"
        autocomplete="tel"
        maxlength="10"
        pattern="[0-9]+"
        placeholder="300 000 0000"
      ></fin-input>
    `);
    const input = inputOf(el);
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('autocomplete')).toBe('tel');
    expect(input.getAttribute('maxlength')).toBe('10');
    expect(input.getAttribute('pattern')).toBe('[0-9]+');
    expect(input.getAttribute('placeholder')).toBe('300 000 0000');
  });

  it('renders prefix and suffix slots', async () => {
    const el = await mount(html`
      <fin-input label="Monto">
        <span slot="prefix">$</span>
        <span slot="suffix">COP</span>
      </fin-input>
    `);
    expect(el.querySelector('[slot="prefix"]')).not.toBeNull();
    expect(el.querySelector('[slot="suffix"]')).not.toBeNull();
  });
});

describe('fin-input: value and events', () => {
  it('updates value and emits fin-input while typing', async () => {
    const el = await mount(html`<fin-input label="Nombre"></fin-input>`);
    const events = [];
    el.addEventListener('fin-input', (event) => events.push(event.detail));

    await type(el, 'Ana');

    expect(el.value).toBe('Ana');
    expect(events.at(-1).value).toBe('Ana');
  });

  it('emits fin-change on blur', async () => {
    const el = await mount(html`<fin-input label="Nombre"></fin-input>`);
    const events = [];
    el.addEventListener('fin-change', (event) => events.push(event.detail));

    await type(el, 'Ana');
    inputOf(el).dispatchEvent(new Event('blur'));

    expect(events).toHaveLength(1);
    expect(events[0].value).toBe('Ana');
  });

  it('does not emit events when disabled', async () => {
    const el = await mount(html`<fin-input label="Nombre" disabled></fin-input>`);
    const events = [];
    el.addEventListener('fin-input', (event) => events.push(event));
    expect(inputOf(el).disabled).toBe(true);
    expect(events).toHaveLength(0);
  });
});

describe('fin-input: native validation', () => {
  it('is invalid when required and empty', async () => {
    const el = await mount(html`<fin-input label="Correo" required></fin-input>`);
    expect(el.checkValidity()).toBe(false);
  });

  it('is valid when required and filled', async () => {
    const el = await mount(html`<fin-input label="Correo" required></fin-input>`);
    await type(el, 'a@b.co');
    expect(el.checkValidity()).toBe(true);
  });

  it('rejects a value that does not match the pattern', async () => {
    const el = await mount(html`<fin-input label="Código" pattern="[0-9]+"></fin-input>`);
    await type(el, 'abc');
    expect(el.checkValidity()).toBe(false);
  });

  it('accepts a value that matches the pattern', async () => {
    const el = await mount(html`<fin-input label="Código" pattern="[0-9]+"></fin-input>`);
    await type(el, '123');
    expect(el.checkValidity()).toBe(true);
  });

  it('does not show its own error before interaction', async () => {
    const el = await mount(html`<fin-input label="Correo" required></fin-input>`);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error')).toBeNull();
  });

  it('shows the required message after blur', async () => {
    const el = await mount(html`<fin-input label="Correo" required></fin-input>`);
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain('Obligatorio');
  });

  it('gives a consumer error priority over the internal one', async () => {
    const el = await mount(
      html`<fin-input label="Correo" required error="Correo no válido"></fin-input>`
    );
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    const error = el.shadowRoot.querySelector('.field-error').textContent;
    expect(error).toContain('Correo no válido');
    expect(error).not.toContain('Obligatorio');
  });
});

describe('fin-input: password', () => {
  it('hides the value by default', async () => {
    const el = await mount(html`<fin-input label="Clave" type="password" value="x"></fin-input>`);
    expect(inputOf(el).type).toBe('password');
  });

  it('reveals the value and sets aria-pressed when toggled', async () => {
    const el = await mount(html`<fin-input label="Clave" type="password"></fin-input>`);
    const toggle = el.shadowRoot.querySelector('.toggle');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Mostrar contraseña');

    toggle.click();
    await el.updateComplete;

    expect(inputOf(el).type).toBe('text');
    expect(el.shadowRoot.querySelector('.toggle').getAttribute('aria-pressed')).toBe('true');
    expect(el.shadowRoot.querySelector('.toggle').getAttribute('aria-label')).toBe(
      'Ocultar contraseña'
    );
  });

  it('hides the value again on blur', async () => {
    const el = await mount(html`<fin-input label="Clave" type="password"></fin-input>`);
    el.shadowRoot.querySelector('.toggle').click();
    await el.updateComplete;
    expect(inputOf(el).type).toBe('text');

    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(inputOf(el).type).toBe('password');
  });

  it('translates the toggle label to English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`<fin-input label="Password" type="password"></fin-input>`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.toggle').getAttribute('aria-label')).toBe('Show password');
  });
});

describe('fin-input: extension hooks', () => {
  it('shows a formatted value while keeping the raw value', async () => {
    const { FinInput } = await import('../src/components/fin-input/fin-input.js');
    class FinUppercaseInput extends FinInput {
      formatValue(raw) {
        return raw.toUpperCase();
      }

      parseValue(displayed) {
        return displayed.toLowerCase();
      }
    }
    if (!customElements.get('fin-uppercase-input')) {
      customElements.define('fin-uppercase-input', FinUppercaseInput);
    }

    const el = await mount(
      html`<fin-uppercase-input label="Código"></fin-uppercase-input>`,
      'fin-uppercase-input'
    );
    await type(el, 'abc');

    expect(inputOf(el).value).toBe('ABC');
    expect(el.value).toBe('abc');
  });
});

describe('fin-input: form participation', () => {
  it('includes its value in FormData under its name', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-input label="Correo" name="email"></fin-input>`);
    form.appendChild(el);
    await type(el, 'a@b.co');

    expect(new FormData(form).get('email')).toBe('a@b.co');
  });

  it('is excluded from FormData when disabled', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-input label="Correo" name="email" disabled></fin-input>`);
    form.appendChild(el);
    await el.updateComplete;
    expect(new FormData(form).has('email')).toBe(false);
  });

  it('restores the initial value on reset', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(
      html`<fin-input label="Correo" name="email" value="inicial"></fin-input>`
    );
    form.appendChild(el);
    await el.updateComplete;

    await type(el, 'cambiado');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('inicial');
  });
});

describe('fin-input: appearance and accessibility', () => {
  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount(html`
      <div>
        <fin-input label="Correo" hint="Usa tu correo personal" value="a@b.co"></fin-input>
        <fin-input label="Código" required error="Código no válido"></fin-input>
        <fin-input label="Clave" type="password" value="secreto"></fin-input>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount(html`
      <div>
        <fin-input label="Correo" hint="Ayuda" required value="a@b.co"></fin-input>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('shows the error with a thicker dashed border, not only color', async () => {
    const el = await mount(html`<fin-input label="Correo" error="Mal"></fin-input>`);
    const wrapper = el.shadowRoot.querySelector('.control-wrapper');
    const styles = getComputedStyle(wrapper);
    expect(styles.borderStyle).toBe('dashed');
    expect(styles.borderWidth).toBe('2px');
    expect(el.shadowRoot.querySelector('.field-error-icon svg')).not.toBeNull();
  });
});
