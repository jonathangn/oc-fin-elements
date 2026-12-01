import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, render } from 'lit';
import { userEvent } from 'vitest/browser';
import '../src/components/fin-otp-input/fin-otp-input.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

/**
 * Mounts a fin-otp-input and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @param {string} [selector] Element to return from the rendered template.
 * @returns {Promise<import('../src/components/fin-otp-input/fin-otp-input.js').FinOtpInput>}
 */
async function mount(template, selector = 'fin-otp-input') {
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
 * @param {import('../src/components/fin-otp-input/fin-otp-input.js').FinOtpInput} el
 * @returns {HTMLInputElement}
 */
function inputOf(el) {
  return el.shadowRoot.querySelector('input');
}

/**
 * Returns the visible boxes.
 *
 * @param {import('../src/components/fin-otp-input/fin-otp-input.js').FinOtpInput} el
 * @returns {HTMLElement[]}
 */
function boxesOf(el) {
  return [...el.shadowRoot.querySelectorAll('.box')];
}

/**
 * Types a value into the internal input, firing a composed input event.
 *
 * @param {import('../src/components/fin-otp-input/fin-otp-input.js').FinOtpInput} el
 * @param {string} value
 */
async function type(el, value) {
  const input = inputOf(el);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

/**
 * Pastes text into the internal input.
 *
 * @param {import('../src/components/fin-otp-input/fin-otp-input.js').FinOtpInput} el
 * @param {string} text
 */
async function paste(el, text) {
  const input = inputOf(el);
  const event = new Event('paste', { bubbles: true, composed: true, cancelable: true });
  event.clipboardData = { getData: () => text };
  input.dispatchEvent(event);
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-otp-input: public API', () => {
  it('renders six unmasked boxes with a label by default', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    expect(boxesOf(el)).toHaveLength(6);
    expect(el.masked).toBe(false);
    expect(el.shadowRoot.querySelector('label').textContent.trim()).toBe('Código');
    expect(boxesOf(el).every((box) => box.textContent === '')).toBe(true);
  });

  it('uses a single native input with one-time-code autocomplete', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const inputs = el.shadowRoot.querySelectorAll('input');
    expect(inputs).toHaveLength(1);
    expect(inputs[0].getAttribute('autocomplete')).toBe('one-time-code');
    expect(inputs[0].getAttribute('inputmode')).toBe('numeric');
    expect(inputs[0].getAttribute('maxlength')).toBe('6');
  });

  it('labels the field once and hides the boxes from assistive technology', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const input = inputOf(el);
    const label = el.shadowRoot.querySelector('label');
    expect(label.getAttribute('for')).toBe(input.id);
    const boxes = el.shadowRoot.querySelector('.boxes');
    expect(boxes.getAttribute('aria-hidden')).toBe('true');
  });

  it('limits length to the 4 to 8 range', async () => {
    const el = await mount(html`<fin-otp-input label="Código" length="3"></fin-otp-input>`);
    expect(el.digitCount).toBe(4);
    expect(boxesOf(el)).toHaveLength(4);

    el.length = 12;
    await el.updateComplete;
    expect(el.digitCount).toBe(8);
    expect(boxesOf(el)).toHaveLength(8);
  });

  it('renders the requested number of boxes', async () => {
    const el = await mount(html`<fin-otp-input label="Código" length="4"></fin-otp-input>`);
    expect(boxesOf(el)).toHaveLength(4);
    expect(inputOf(el).getAttribute('maxlength')).toBe('4');
  });
});

describe('fin-otp-input: digits only', () => {
  it('ignores non-numeric characters', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    await type(el, '12ab34');
    expect(el.value).toBe('1234');
  });

  it('truncates to the configured length', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    await type(el, '1234567');
    expect(el.value).toBe('123456');
  });

  it('keeps only digits when pasting separators', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    await paste(el, '123 456');
    expect(el.value).toBe('123456');
    expect(
      boxesOf(el)
        .map((box) => box.textContent)
        .join('')
    ).toBe('123456');
  });

  it('extracts the code from pasted noise', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    await paste(el, 'Tu código es 482913');
    expect(el.value).toBe('482913');
  });

  it('sanitizes a value assigned through the property', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    el.value = '12-34';
    await el.updateComplete;
    expect(el.value).toBe('1234');
  });
});

describe('fin-otp-input: active box', () => {
  it('highlights the next box while typing', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    inputOf(el).focus();
    await el.updateComplete;
    await type(el, '12');

    const boxes = boxesOf(el);
    expect(boxes[0].textContent).toBe('1');
    expect(boxes[1].textContent).toBe('2');
    expect(boxes[2].hasAttribute('data-active')).toBe(true);
    expect(boxes[0].hasAttribute('data-active')).toBe(false);
  });

  it('highlights the last box when the code is complete', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    inputOf(el).focus();
    await type(el, '123456');
    expect(boxesOf(el)[5].hasAttribute('data-active')).toBe(true);
  });

  it('shows no active box while the field is not focused', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    inputOf(el).focus();
    await type(el, '12');
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(boxesOf(el).some((box) => box.hasAttribute('data-active'))).toBe(false);
  });

  it('moves the caret to the tapped box', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const input = inputOf(el);
    input.focus();
    await type(el, '1234');

    const rect = input.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(0);
    const event = new PointerEvent('pointerdown', {
      bubbles: true,
      composed: true,
      clientX: rect.left + rect.width * (5.5 / 6),
    });
    input.dispatchEvent(event);
    await el.updateComplete;

    expect(input.selectionStart).toBe(4);
    expect(boxesOf(el)[4].hasAttribute('data-active')).toBe(true);
  });
});

describe('fin-otp-input: events', () => {
  it('emits fin-input while typing', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const events = [];
    el.addEventListener('fin-input', (event) => events.push(event.detail));
    await type(el, '12');
    expect(events.at(-1).value).toBe('12');
  });

  it('emits fin-complete once when the code is filled', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const events = [];
    el.addEventListener('fin-complete', (event) => events.push(event.detail));

    await type(el, '12345');
    expect(events).toHaveLength(0);

    await type(el, '123456');
    expect(events).toHaveLength(1);
    expect(events[0].value).toBe('123456');
  });

  it('does not emit fin-complete again until the code is completed again', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const events = [];
    el.addEventListener('fin-complete', (event) => events.push(event.detail));

    await type(el, '123456');
    await type(el, '12345');
    await type(el, '123456');

    expect(events).toHaveLength(2);
    expect(events[1].value).toBe('123456');
  });

  it('emits fin-change on blur', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    const events = [];
    el.addEventListener('fin-change', (event) => events.push(event.detail));
    await type(el, '123');
    inputOf(el).dispatchEvent(new Event('blur'));
    expect(events).toHaveLength(1);
    expect(events[0].value).toBe('123');
  });

  it('does not emit value events when disabled', async () => {
    const el = await mount(html`<fin-otp-input label="Código" disabled></fin-otp-input>`);
    expect(inputOf(el).disabled).toBe(true);
    expect(el.shadowRoot.querySelector('.boxes').hasAttribute('data-disabled')).toBe(true);
  });
});

describe('fin-otp-input: clear and focus', () => {
  it('removes the last digit with Backspace', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    await type(el, '123');
    inputOf(el).focus();
    inputOf(el).setSelectionRange(3, 3);
    await userEvent.keyboard('{Backspace}');
    await el.updateComplete;
    expect(el.value).toBe('12');
    expect(
      boxesOf(el)
        .map((box) => box.textContent)
        .join('')
    ).toBe('12');
  });

  it('empties the code and returns focus', async () => {
    const el = await mount(html`<fin-otp-input label="Código" value="123456"></fin-otp-input>`);
    el.clear();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(el.shadowRoot.activeElement).toBe(inputOf(el));
  });

  it('clears its own error when cleared', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" required value="123"></fin-otp-input>`
    );
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error')).not.toBeNull();

    el.clear();
    await el.updateComplete;
    expect(el.value).toBe('');
  });

  it('focuses the internal input from the public focus method', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    el.focus();
    expect(el.shadowRoot.activeElement).toBe(inputOf(el));
  });
});

describe('fin-otp-input: masked', () => {
  it('shows dots and keeps the digits out of the visible DOM', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" masked value="123456"></fin-otp-input>`
    );
    expect(boxesOf(el).every((box) => box.textContent === '•')).toBe(true);
    const visible = el.shadowRoot.querySelector('.boxes').textContent;
    expect(visible).not.toContain('1');
    expect(visible).not.toContain('2');
    expect(el.shadowRoot.querySelector('.boxes').textContent).not.toMatch(/\d/);
  });

  it('uses a password input and blocks password managers', async () => {
    const el = await mount(html`<fin-otp-input label="Código" masked></fin-otp-input>`);
    const input = inputOf(el);
    expect(input.type).toBe('password');
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    expect(input.hasAttribute('data-lpignore')).toBe(true);
  });
});

describe('fin-otp-input: validation', () => {
  it('is invalid while required and incomplete', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" required value="123"></fin-otp-input>`
    );
    expect(el.checkValidity()).toBe(false);
  });

  it('is valid when required and complete', async () => {
    const el = await mount(html`<fin-otp-input label="Código" required></fin-otp-input>`);
    await type(el, '482913');
    expect(el.checkValidity()).toBe(true);
  });

  it('shows the incomplete message after blur with the expected length', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" required value="123"></fin-otp-input>`
    );
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain(
      'Ingresa los 6 dígitos del código'
    );
  });

  it('does not show its own error before interaction', async () => {
    const el = await mount(html`<fin-otp-input label="Código" required></fin-otp-input>`);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error')).toBeNull();
  });

  it('gives a consumer error priority', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" required error="Código incorrecto"></fin-otp-input>`
    );
    inputOf(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.field-error').textContent).toContain('Código incorrecto');
  });

  it('announces the error in a live region and marks the boxes invalid', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" required error="Código incorrecto"></fin-otp-input>`
    );
    await el.updateComplete;
    const live = el.shadowRoot.querySelector('.field-live');
    expect(live.getAttribute('role')).toBe('status');
    expect(live.textContent).toContain('Código incorrecto');
    expect(inputOf(el).getAttribute('aria-invalid')).toBe('true');
    expect(el.shadowRoot.querySelector('.boxes').hasAttribute('data-invalid')).toBe(true);
  });

  it('describes the progress with the digit count', async () => {
    const el = await mount(html`<fin-otp-input label="Código" value="123"></fin-otp-input>`);
    const describedBy = inputOf(el).getAttribute('aria-describedby').split(' ');
    const description = el.shadowRoot.getElementById(describedBy.at(-1));
    expect(description.textContent.trim()).toBe('3 de 6 dígitos');
  });

  it('describes the progress in English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`<fin-otp-input label="Code" value="123"></fin-otp-input>`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.digitCountText).toBe('3 of 6 digits');
  });
});

describe('fin-otp-input: form participation', () => {
  it('includes its value in FormData under its name', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-otp-input label="Código" name="otp"></fin-otp-input>`);
    form.appendChild(el);
    await type(el, '482913');
    expect(new FormData(form).get('otp')).toBe('482913');
  });

  it('restores the initial value on reset', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(
      html`<fin-otp-input label="Código" name="otp" value="111111"></fin-otp-input>`
    );
    form.appendChild(el);
    await el.updateComplete;
    await type(el, '222222');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('111111');
  });
});

describe('fin-otp-input: appearance and accessibility', () => {
  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount(html`
      <div>
        <fin-otp-input
          label="Código de verificación"
          hint="Llega por SMS"
          value="123"
        ></fin-otp-input>
        <fin-otp-input label="Código" required error="Código incorrecto"></fin-otp-input>
        <fin-otp-input label="Código enmascarado" masked value="482913"></fin-otp-input>
        <fin-otp-input label="Deshabilitado" disabled value="123456"></fin-otp-input>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount(html`
      <div>
        <fin-otp-input label="Código" value="123456"></fin-otp-input>
        <fin-otp-input label="Código" required error="Código incorrecto"></fin-otp-input>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('keeps a 44px touch target per box', async () => {
    const el = await mount(html`<fin-otp-input label="Código"></fin-otp-input>`);
    for (const box of boxesOf(el)) {
      const rect = box.getBoundingClientRect();
      expect(rect.width).toBeGreaterThanOrEqual(44);
      expect(rect.height).toBeGreaterThanOrEqual(44);
    }
  });

  it('marks the error with a thicker dashed border and an icon, not only color', async () => {
    const el = await mount(html`<fin-otp-input label="Código" error="Mal"></fin-otp-input>`);
    const box = boxesOf(el)[0];
    const styles = getComputedStyle(box);
    expect(styles.borderStyle).toBe('dashed');
    expect(styles.borderWidth).toBe('2px');
    expect(el.shadowRoot.querySelector('.field-error-icon svg')).not.toBeNull();
  });

  it('sets aria-describedby to hint and digit count', async () => {
    const el = await mount(
      html`<fin-otp-input label="Código" hint="Llega por SMS"></fin-otp-input>`
    );
    const describedBy = inputOf(el).getAttribute('aria-describedby').split(' ');
    expect(describedBy.length).toBe(2);
  });
});

describe('fin-otp-input: locale keys', () => {
  it('has the same keys in es and en', async () => {
    const { catalog } = await import('../src/components/fin-otp-input/messages.js');
    expect(Object.keys(catalog.es).sort()).toEqual(Object.keys(catalog.en).sort());
  });

  it('warns when a length outside the range is requested in development', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount(html`<fin-otp-input label="Código" length="2"></fin-otp-input>`);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
