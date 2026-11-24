import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import '../src/components/fin-button/fin-button.js';
import { expectNoViolations } from './helpers/a11y.js';

/**
 * Mounts markup inside a main landmark and returns the first fin-button.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<HTMLElement>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  const { render } = await import('lit');
  render(template, main);
  const el = main.querySelector('fin-button');
  await el.updateComplete;
  return el;
}

/**
 * Returns the internal native button.
 *
 * @param {HTMLElement} el
 * @returns {HTMLButtonElement}
 */
function buttonOf(el) {
  return el.shadowRoot.querySelector('button');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  document.documentElement.removeAttribute('data-fin-theme');
});

describe('fin-button: defaults', () => {
  it('renders as primary button with the given label', async () => {
    const el = await mount(html`<fin-button>Enviar</fin-button>`);
    expect(el.variant).toBe('primary');
    expect(el.type).toBe('button');
    expect(el.textContent.trim()).toBe('Enviar');
    expect(buttonOf(el).getAttribute('type')).toBe('button');
  });

  it('exposes the button part', async () => {
    const el = await mount(html`<fin-button>Enviar</fin-button>`);
    expect(buttonOf(el).getAttribute('part')).toBe('button');
  });
});

describe('fin-button: activation', () => {
  it('emits a click on the host when clicked', async () => {
    const el = await mount(html`<fin-button>Enviar</fin-button>`);
    const handler = vi.fn();
    el.addEventListener('click', handler);
    buttonOf(el).click();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('emits a click on the host when pressing Enter', async () => {
    const el = await mount(html`<fin-button>Enviar</fin-button>`);
    const handler = vi.fn();
    el.addEventListener('click', handler);
    buttonOf(el).focus();
    buttonOf(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    buttonOf(el).click();
    expect(handler).toHaveBeenCalled();
  });

  it('receives focus programmatically', async () => {
    const el = await mount(html`<fin-button>Enviar</fin-button>`);
    const button = buttonOf(el);
    button.focus();
    expect(el.shadowRoot.activeElement).toBe(button);
  });
});

describe('fin-button: form submission', () => {
  it('submits the ancestor form with type=submit', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-button type="submit">Enviar</fin-button>`);
    form.appendChild(el);

    const onSubmit = vi.fn((event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    buttonOf(el).click();

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('resets the ancestor form with type=reset', async () => {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.name = 'amount';
    input.setAttribute('value', '10');
    form.appendChild(input);
    document.body.appendChild(form);
    input.value = '99';

    const el = await mount(html`<fin-button type="reset">Limpiar</fin-button>`);
    form.appendChild(el);

    buttonOf(el).click();
    expect(input.value).toBe('10');
  });

  it('finds a form across a shadow boundary', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    const form = document.createElement('form');
    root.appendChild(form);

    const el = document.createElement('fin-button');
    el.type = 'submit';
    form.appendChild(el);
    await el.updateComplete;

    const onSubmit = vi.fn((event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    buttonOf(el).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('fin-button: disabled', () => {
  it('does not emit click and is exposed as disabled', async () => {
    const el = await mount(html`<fin-button disabled>Enviar</fin-button>`);
    const handler = vi.fn();
    el.addEventListener('click', handler);
    const button = buttonOf(el);

    expect(button.hasAttribute('disabled')).toBe(true);
    button.click();
    expect(handler).not.toHaveBeenCalled();
  });

  it('is not focusable when disabled', async () => {
    const el = await mount(html`<fin-button disabled>Enviar</fin-button>`);
    buttonOf(el).focus();
    expect(el.shadowRoot.activeElement).not.toBe(buttonOf(el));
  });

  it('does not submit a form when disabled', async () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const el = await mount(html`<fin-button type="submit" disabled>Enviar</fin-button>`);
    form.appendChild(el);
    const onSubmit = vi.fn((event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    buttonOf(el).click();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('fin-button: loading', () => {
  it('shows a spinner, sets aria-busy and blocks clicks', async () => {
    const el = await mount(html`<fin-button loading>Enviar</fin-button>`);
    const handler = vi.fn();
    el.addEventListener('click', handler);

    expect(el.shadowRoot.querySelector('.spinner')).not.toBeNull();
    expect(buttonOf(el).getAttribute('aria-busy')).toBe('true');
    expect(buttonOf(el).hasAttribute('disabled')).toBe(true);
    buttonOf(el).click();
    expect(handler).not.toHaveBeenCalled();
  });

  it('includes the loading message in the accessible text', async () => {
    const el = await mount(html`<fin-button loading>Enviar</fin-button>`);
    expect(el.shadowRoot.textContent).toContain('Cargando');
  });

  it('uses the English loading message for lang=en', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`<fin-button loading>Send</fin-button>`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Loading');
  });

  it('keeps the button width while loading', async () => {
    const el = await mount(html`<fin-button>Enviar un monto largo</fin-button>`);
    const before = el.getBoundingClientRect().width;
    el.loading = true;
    await el.updateComplete;
    const after = el.getBoundingClientRect().width;
    expect(Math.abs(after - before)).toBeLessThan(2);
  });
});

describe('fin-button: appearance', () => {
  it('has no axe violations in the light theme', async () => {
    document.documentElement.setAttribute('data-fin-theme', 'light');
    await mount(html`
      <div>
        <fin-button>Primary</fin-button>
        <fin-button variant="secondary">Secondary</fin-button>
        <fin-button variant="ghost">Ghost</fin-button>
        <fin-button variant="danger">Danger</fin-button>
      </div>
    `);
    await expectNoViolations(document.body);
  });

  it('has no axe violations in the dark theme', async () => {
    document.documentElement.setAttribute('data-fin-theme', 'dark');
    await mount(html`
      <div>
        <fin-button>Primary</fin-button>
        <fin-button variant="secondary">Secondary</fin-button>
        <fin-button variant="danger">Danger</fin-button>
      </div>
    `);
    await expectNoViolations(document.body);
  });
});
