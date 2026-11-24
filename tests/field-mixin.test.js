import { afterEach, describe, expect, it } from 'vitest';
import { LitElement, css, html, render } from 'lit';
import { FinFieldMixin, fieldStyles } from '../src/core/field/fin-field-mixin.js';
import { FinMessages } from '../src/core/i18n/messages-controller.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

const catalog = {
  es: { required: 'Obligatorio' },
  en: { required: 'Required' },
};

class TestField extends FinFieldMixin(LitElement) {
  static styles = [
    fieldStyles,
    css`
      .control {
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        border: var(--fin-border-width-sm) solid var(--fin-color-border);
        border-radius: var(--fin-border-radius-md);
        padding: var(--fin-spacing-sm);
        font: inherit;
      }

      .control:focus-visible {
        outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
        outline-offset: var(--fin-focus-ring-offset);
      }
    `,
  ];

  static properties = { ...FinFieldMixin(LitElement).properties };

  constructor() {
    super();
    this.i18n = new FinMessages(this, {
      component: 'fin-test-field',
      catalog,
      getMessages: () => this.messages,
    });
  }

  renderControl(ids) {
    return html`
      <input
        id=${ids.control}
        class="control"
        part="input"
        .value=${this.value ?? ''}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${this.onInput}
        @blur=${this.onBlur}
      />
    `;
  }

  onInput(event) {
    this.value = event.target.value;
    this.emitInput(this.value);
  }

  onBlur() {
    this.markTouched();
    this.emitChange(this.value ?? '');
  }
}

customElements.define('fin-test-field', TestField);

/**
 * Mounts a field and waits for its first render.
 *
 * @param {Record<string, unknown>} [props]
 * @returns {Promise<TestField>}
 */
async function mount(props = {}) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  const el = new TestField();
  Object.assign(el, props);
  main.appendChild(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
});

describe('FinFieldMixin: label and ids', () => {
  it('associates the label with the internal control', async () => {
    const el = await mount({ label: 'Correo' });
    const label = el.shadowRoot.querySelector('label');
    const input = el.shadowRoot.querySelector('input');

    expect(label.textContent.trim()).toBe('Correo');
    expect(label.getAttribute('for')).toBe(input.id);
  });

  it('exposes the label as the accessible name', async () => {
    const el = await mount({ label: 'Correo' });
    await expectNoViolations(document.body);
    expect(el.shadowRoot.querySelector('label').getAttribute('for')).toBe(
      el.shadowRoot.querySelector('input').id
    );
  });

  it('marks required controls with aria-required and an indicator', async () => {
    const el = await mount({ label: 'Correo', required: true });
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(el.shadowRoot.querySelector('.field-required')).not.toBeNull();
  });

  it('generates different ids for two instances', async () => {
    const first = await mount({ label: 'Uno' });
    const second = await mount({ label: 'Dos' });
    const idsOf = (el) => {
      const input = el.shadowRoot.querySelector('input');
      return [input.id, el.shadowRoot.querySelector('label').id];
    };
    const [a1, a2] = idsOf(first);
    const [b1, b2] = idsOf(second);
    expect(a1).not.toBe(b1);
    expect(a2).not.toBe(b2);
  });
});

describe('FinFieldMixin: hint', () => {
  it('shows the hint and references it with aria-describedby', async () => {
    const el = await mount({ label: 'Correo', hint: 'Usa tu correo personal' });
    const hint = el.shadowRoot.querySelector('.field-hint');
    const input = el.shadowRoot.querySelector('input');

    expect(hint.textContent.trim()).toBe('Usa tu correo personal');
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
  });
});

describe('FinFieldMixin: error', () => {
  it('replaces the hint, sets aria-invalid and uses a live region', async () => {
    const el = await mount({ label: 'Correo', hint: 'Ayuda' });
    el.error = 'Correo no válido';
    await el.updateComplete;

    const input = el.shadowRoot.querySelector('input');
    const live = el.shadowRoot.querySelector('.field-live');
    const hint = el.shadowRoot.querySelector('.field-hint');

    expect(hint.hasAttribute('hidden')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(live.id);
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toContain('Correo no válido');
  });

  it('restores the hint and removes aria-invalid when the error clears', async () => {
    const el = await mount({ label: 'Correo', hint: 'Ayuda', error: 'Mal' });
    el.error = undefined;
    await el.updateComplete;

    const input = el.shadowRoot.querySelector('input');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(el.shadowRoot.querySelector('.field-hint').hasAttribute('hidden')).toBe(false);
  });

  it('keeps the live region in the DOM before any error exists', async () => {
    const el = await mount({ label: 'Correo' });
    expect(el.shadowRoot.querySelector('.field-live')).not.toBeNull();
  });
});

describe('FinFieldMixin: events', () => {
  it('emits fin-input with the current value', async () => {
    const el = await mount({ label: 'Correo' });
    const events = [];
    el.addEventListener('fin-input', (event) => events.push(event));

    const input = el.shadowRoot.querySelector('input');
    input.value = 'a@b.co';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(events).toHaveLength(1);
    expect(events[0].detail.value).toBe('a@b.co');
    expect(events[0].bubbles).toBe(true);
    expect(events[0].composed).toBe(true);
  });

  it('emits fin-change on blur', async () => {
    const el = await mount({ label: 'Correo' });
    const events = [];
    el.addEventListener('fin-change', (event) => events.push(event));

    const input = el.shadowRoot.querySelector('input');
    input.value = 'a@b.co';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('blur'));

    expect(events).toHaveLength(1);
    expect(events[0].detail.value).toBe('a@b.co');
  });
});

describe('FinFieldMixin: form participation', () => {
  it('includes the value in FormData', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount({ label: 'Correo', name: 'email', value: 'a@b.co' });
    form.appendChild(el);
    el.setFormValue(el.value);
    await el.updateComplete;

    expect(new FormData(form).get('email')).toBe('a@b.co');
  });

  it('restores the initial value on form reset and clears the error', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount({ label: 'Correo', name: 'email', value: 'inicial' });
    form.appendChild(el);
    await el.updateComplete;

    el.value = 'cambiado';
    el.error = 'Mal';
    form.reset();
    await el.updateComplete;

    expect(el.value).toBe('inicial');
    expect(el.error).toBeUndefined();
  });

  it('is invalid when required and empty', async () => {
    const el = await mount({ label: 'Correo', name: 'email', required: true });
    el.setFormValue('', { valueMissing: true }, 'Requerido');
    expect(el.checkValidity()).toBe(false);
  });

  it('is valid with a value', async () => {
    const el = await mount({ label: 'Correo', name: 'email', required: true, value: 'a@b.co' });
    el.setFormValue(el.value);
    expect(el.checkValidity()).toBe(true);
  });
});

describe('FinFieldMixin: appearance and accessibility', () => {
  it('has no axe violations in the light theme', async () => {
    applyTheme('light');
    await mount({ label: 'Correo', hint: 'Ayuda', error: 'Correo no válido', value: 'x' });
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    applyTheme('dark');
    await mount({ label: 'Correo', hint: 'Ayuda', required: true, value: 'x' });
    await expectNoViolations(document.body);
    resetTheme();
  });

  it('shows the error with an icon, not only color', async () => {
    const el = await mount({ label: 'Correo', error: 'Correo no válido' });
    expect(el.shadowRoot.querySelector('.field-error-icon svg')).not.toBeNull();
  });
});

describe('FinFieldMixin: slots', () => {
  it('uses the label slot when the label property is absent', async () => {
    const main = document.createElement('main');
    document.body.appendChild(main);
    render(
      html`<fin-test-field><span slot="label">Etiqueta por slot</span></fin-test-field>`,
      main
    );
    const el = main.querySelector('fin-test-field');
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    // Slotted nodes stay in the light DOM, so read the assigned nodes.
    const slot = el.shadowRoot.querySelector('slot[name="label"]');
    const assigned = slot.assignedNodes({ flatten: true });
    expect(assigned.map((node) => node.textContent).join('')).toContain('Etiqueta por slot');
    expect(el.textContent).toContain('Etiqueta por slot');
  });

  it('uses the hint slot and references it with aria-describedby', async () => {
    const main = document.createElement('main');
    document.body.appendChild(main);
    render(
      html`<fin-test-field label="Correo"><span slot="hint">Ayuda por slot</span></fin-test-field>`,
      main
    );
    const el = main.querySelector('fin-test-field');
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    const hint = el.shadowRoot.querySelector('.field-hint');
    expect(hint.hasAttribute('hidden')).toBe(false);
    const slot = hint.querySelector('slot[name="hint"]');
    const assigned = slot.assignedNodes({ flatten: true });
    expect(assigned.map((node) => node.textContent).join('')).toContain('Ayuda por slot');
    expect(el.shadowRoot.querySelector('input').getAttribute('aria-describedby')).toBe(hint.id);
  });

  it('renders content passed to the error slot', async () => {
    const main = document.createElement('main');
    document.body.appendChild(main);
    render(
      html`<fin-test-field label="Correo"
        ><span slot="error">Error por slot</span></fin-test-field
      >`,
      main
    );
    const el = main.querySelector('fin-test-field');
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect(el.textContent).toContain('Error por slot');
  });
});
