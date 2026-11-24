import { afterEach, describe, expect, it, vi } from 'vitest';
import { LitElement, html } from 'lit';
import {
  FALLBACK_LANG,
  baseLang,
  findClosestLang,
  getLang,
  observeLang,
  resolveLang,
} from '../src/core/i18n/lang.js';
import {
  FinMessages,
  interpolate,
  pluralMessage,
  isDev,
} from '../src/core/i18n/messages-controller.js';
import { getMessageResolver, setMessageResolver } from '../src/core/i18n/resolver.js';

const originalLang = document.documentElement.lang;

afterEach(() => {
  document.documentElement.lang = originalLang;
  setMessageResolver(null);
  document.body.innerHTML = '';
});

describe('baseLang', () => {
  it('returns the base language of a regional variant', () => {
    expect(baseLang('es-CO')).toBe('es');
    expect(baseLang('en-US')).toBe('en');
  });

  it('normalizes case and whitespace', () => {
    expect(baseLang('  ES-co ')).toBe('es');
  });

  it('returns an empty string for missing values', () => {
    expect(baseLang(null)).toBe('');
    expect(baseLang('')).toBe('');
  });
});

describe('resolveLang', () => {
  it('keeps supported languages', () => {
    expect(resolveLang('es-CO')).toBe('es');
    expect(resolveLang('en')).toBe('en');
  });

  it('falls back to es for unsupported languages', () => {
    expect(resolveLang('fr')).toBe(FALLBACK_LANG);
  });
});

describe('getLang', () => {
  it('uses the lang of an ancestor', () => {
    document.documentElement.lang = 'es';
    const container = document.createElement('div');
    container.setAttribute('lang', 'en');
    const child = document.createElement('span');
    container.appendChild(child);
    document.body.appendChild(container);

    expect(getLang(child)).toBe('en');
  });

  it('walks out of shadow roots to the host ancestors', () => {
    document.documentElement.lang = 'es';
    const container = document.createElement('div');
    container.setAttribute('lang', 'en');
    const host = document.createElement('div');
    container.appendChild(host);
    document.body.appendChild(container);

    const root = host.attachShadow({ mode: 'open' });
    const inner = document.createElement('span');
    root.appendChild(inner);

    expect(findClosestLang(inner)).toBe('en');
    expect(getLang(inner)).toBe('en');
  });

  it('uses <html lang> when nothing else declares a language', () => {
    document.documentElement.lang = 'en';
    const el = document.createElement('div');
    document.body.appendChild(el);
    expect(getLang(el)).toBe('en');
  });

  it('uses the fallback language for unsupported languages', () => {
    document.documentElement.lang = 'fr';
    const el = document.createElement('div');
    document.body.appendChild(el);
    expect(getLang(el)).toBe('es');
  });
});

describe('observeLang', () => {
  it('notifies listeners when lang changes, ignoring unrelated attributes', async () => {
    document.documentElement.lang = 'es';
    let calls = 0;
    const stop = observeLang(() => {
      calls += 1;
    });

    document.documentElement.setAttribute('data-unrelated', '1');
    await Promise.resolve();
    expect(calls).toBe(0);

    document.documentElement.lang = 'en';
    await Promise.resolve();
    await Promise.resolve();
    expect(calls).toBe(1);

    stop();
    document.documentElement.lang = 'es';
    await Promise.resolve();
    await Promise.resolve();
    expect(calls).toBe(1);
  });
});

describe('interpolate', () => {
  it('replaces named parameters', () => {
    expect(interpolate('Paso {current} de {total}', { current: 2, total: 3 })).toBe('Paso 2 de 3');
  });

  it('keeps unknown placeholders untouched', () => {
    expect(interpolate('Paso {current} de {total}', { current: 2 })).toBe('Paso 2 de {total}');
  });
});

describe('pluralMessage', () => {
  const catalog = {
    'items-one': '{count} movimiento',
    'items-other': '{count} movimientos',
  };

  it('selects the singular form', () => {
    expect(pluralMessage(catalog, 'items', 1, 'es')).toBe('{count} movimiento');
  });

  it('selects the plural form', () => {
    expect(pluralMessage(catalog, 'items', 5, 'es')).toBe('{count} movimientos');
  });
});

describe('isDev', () => {
  it('reports development mode under Vitest', () => {
    expect(isDev()).toBe(true);
  });
});

class TestMessages extends LitElement {
  static properties = { messages: { attribute: false } };

  static catalog = {
    es: {
      greet: 'Hola {name}',
      'only-es': 'Solo español',
      'items-one': '{count} item',
      'items-other': '{count} items',
    },
    en: { greet: 'Hello {name}' },
  };

  constructor() {
    super();
    this.messages = undefined;
    this.i18n = new FinMessages(this, {
      component: 'fin-test',
      catalog: TestMessages.catalog,
      getMessages: () => this.messages,
    });
  }

  render() {
    return html`<p>${this.i18n.t('greet', { name: 'Ana' })}</p>`;
  }
}

customElements.define('fin-test-messages', TestMessages);

/**
 * Creates and connects a test element, returning it after the first update.
 *
 * @param {'es'|'en'} lang
 * @returns {Promise<TestMessages>}
 */
async function mount(lang) {
  document.documentElement.lang = lang;
  const el = new TestMessages();
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

describe('FinMessages', () => {
  it('uses the messages of the resolved language', async () => {
    const el = await mount('en');
    expect(el.i18n.lang).toBe('en');
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Hello Ana');
  });

  it('uses the base language for regional variants', async () => {
    const el = await mount('es-CO');
    expect(el.i18n.lang).toBe('es');
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Hola Ana');
  });

  it('falls back to es for unsupported languages', async () => {
    const el = await mount('fr');
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Hola Ana');
  });

  it('applies partial overrides and keeps the other defaults', async () => {
    const el = await mount('es');
    el.messages = { greet: 'Qué tal {name}' };
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Qué tal Ana');
    expect(el.i18n.t('only-es')).toBe('Solo español');
  });

  it('uses the es message when the active language misses the key', async () => {
    const el = await mount('en');
    expect(el.i18n.t('only-es')).toBe('Solo español');
  });

  it('returns the key and warns when no catalog has it', async () => {
    const el = await mount('en');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(el.i18n.t('missing-key')).toBe('missing-key');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('missing-key'));
    warn.mockRestore();
  });

  it('resolves plural forms with count', async () => {
    const el = await mount('es');
    expect(el.i18n.t('items', { count: 1 })).toBe('1 item');
    expect(el.i18n.t('items', { count: 5 })).toBe('5 items');
  });

  it('prefers the external resolver over the local catalog', async () => {
    const el = await mount('es');
    const seen = [];
    setMessageResolver((key) => {
      seen.push(key);
      return key === 'fin-elements.fin-test.greet' ? 'Externo' : null;
    });
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Externo');
    expect(seen).toContain('fin-elements.fin-test.greet');
    expect(getMessageResolver()).toBeTypeOf('function');
  });

  it('falls back to the catalog when the resolver returns null', async () => {
    const el = await mount('es');
    setMessageResolver(() => null);
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Hola Ana');
  });

  it('re-renders when the document language changes', async () => {
    const el = await mount('es');
    expect(el.shadowRoot.querySelector('p').textContent).toBe('Hola Ana');

    document.documentElement.lang = 'en';
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect(el.i18n.lang).toBe('en');
    expect(el.shadowRoot.querySelector('p').textContent).toBe('Hello Ana');
  });

  it('re-renders when an ancestor language changes', async () => {
    document.documentElement.lang = 'es';
    const container = document.createElement('div');
    container.setAttribute('lang', 'es');
    const el = new TestMessages();
    container.appendChild(el);
    document.body.appendChild(container);
    await el.updateComplete;
    expect(el.i18n.lang).toBe('es');

    container.setAttribute('lang', 'en');
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.i18n.lang).toBe('en');
  });
});

describe('FinMessages override key forms', () => {
  it('accepts fully qualified keys in the messages property', async () => {
    const el = await mount('es');
    el.messages = { 'fin-elements.fin-test.greet': 'Cualificado {name}' };
    expect(el.i18n.t('greet', { name: 'Ana' })).toBe('Cualificado Ana');
  });
});
