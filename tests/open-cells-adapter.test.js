import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-button/fin-button.js';
import {
  getMessageResolver,
  notifyMessagesChange,
  setMessageResolver,
} from '../src/core/i18n/resolver.js';

/**
 * Mocks fetch so localize can load resources without a server.
 *
 * @param {Record<string, Record<string, string>>} resources Locale resources.
 * @returns {import('vitest').MockInstance}
 */
function mockResources(resources) {
  const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    return new Response(JSON.stringify(resources), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  return spy;
}

/**
 * Mounts a loading fin-button inside a main landmark.
 *
 * @returns {Promise<import('../src/components/fin-button/fin-button.js').FinButton>}
 */
async function mountButton() {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  const container = document.createElement('div');
  main.appendChild(container);
  render(html`<fin-button loading>Enviar</fin-button>`, container);
  const el = container.querySelector('fin-button');
  await el.updateComplete;
  return el;
}

let disconnect;

beforeEach(() => {
  document.documentElement.lang = 'es';
});

afterEach(async () => {
  disconnect?.();
  disconnect = undefined;
  vi.restoreAllMocks();
  setMessageResolver(null);
  document.body.innerHTML = '';
  const { resetIntl } = await import('@open-cells/localize');
  resetIntl();
});

describe('open-cells adapter', () => {
  it('registers the localize resolver', async () => {
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();
    expect(getMessageResolver()).toBe(module.localizeResolver);
  });

  it('returns null for keys the app does not define', async () => {
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();
    expect(module.localizeResolver('fin-elements.fin-button.loading')).toBeNull();
  });

  it('uses the app text loaded through localize', async () => {
    mockResources({
      es: { 'fin-elements.fin-button.loading': 'Procesando tu pago' },
    });
    const localize = await import('@open-cells/localize');
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();

    localize.setUrl('locales.json');
    await localize.requestResources();

    expect(module.localizeResolver('fin-elements.fin-button.loading')).toBe('Procesando tu pago');
  });

  it('falls back to the component catalog when the app misses the key', async () => {
    mockResources({ es: { 'some.other.key': 'Otro' } });
    const localize = await import('@open-cells/localize');
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();

    localize.setUrl('locales.json');
    await localize.requestResources();

    const el = await mountButton();
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Cargando');
  });

  it('follows a language change made through setLang', async () => {
    mockResources({
      es: { 'fin-elements.fin-button.loading': 'Cargando en español' },
      en: { 'fin-elements.fin-button.loading': 'Loading from the app' },
    });
    const localize = await import('@open-cells/localize');
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();

    localize.setUrl('locales.json');
    await localize.requestResources();
    expect(module.localizeResolver('fin-elements.fin-button.loading')).toBe('Cargando en español');

    localize.setLang('en');
    expect(module.localizeResolver('fin-elements.fin-button.loading')).toBe('Loading from the app');
  });

  it('does not request resources by itself', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('re-renders components on locale events', async () => {
    const module = await import('../src/open-cells/index.js');
    disconnect = module.connectOpenCells();

    const el = await mountButton();
    const spy = vi.spyOn(el, 'requestUpdate');

    window.dispatchEvent(new CustomEvent('app-localize-status-change'));
    window.dispatchEvent(new CustomEvent('app-localize-resources-loaded'));

    expect(spy).toHaveBeenCalled();
  });
});

describe('library without the adapter', () => {
  it('works and translates with the default catalog', async () => {
    const el = await mountButton();
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Cargando');
  });

  it('uses a custom resolver registered by the consumer', async () => {
    setMessageResolver((key) => (key.endsWith('loading') ? 'Custom loading' : null));
    const el = await mountButton();
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Custom loading');
  });

  it('re-renders when the resolver is replaced', async () => {
    const el = await mountButton();
    const spy = vi.spyOn(el, 'requestUpdate');
    setMessageResolver(() => 'x');
    notifyMessagesChange();
    expect(spy).toHaveBeenCalled();
  });

  it('keeps the core free of a localize import', async () => {
    const core = await import('../src/core/i18n/messages-controller.js');
    expect(core.FinMessages).toBeTypeOf('function');
    expect(getMessageResolver()).toBeNull();
  });
});
