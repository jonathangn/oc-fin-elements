/**
 * Reactive controller that resolves component messages.
 *
 * Resolution order for a key:
 * 1. The consumer-provided `messages` property (partial overrides).
 * 2. The external resolver registered with `setMessageResolver()`.
 * 3. The component catalog for the resolved language.
 * 4. The component catalog for the fallback language (`es`).
 * 5. The key itself, with a development warning.
 *
 * Messages support `{name}` parameters and plural selection through
 * `Intl.PluralRules` when a `count` parameter is passed.
 */

import { FALLBACK_LANG, getLang, observeLang, resolveLang } from './lang.js';
import { getMessageResolver, onMessagesChange } from './resolver.js';

/**
 * Reports whether development-only warnings are enabled.
 *
 * @returns {boolean}
 */
export function isDev() {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
}

/**
 * Replaces `{name}` placeholders with values from `params`. Placeholders
 * without a matching parameter are left untouched.
 *
 * @param {string} text
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function interpolate(text, params) {
  if (!params) {
    return text;
  }
  return text.replace(/\{(\w+)\}/g, (match, name) => {
    const value = params[name];
    return value === undefined || value === null ? match : String(value);
  });
}

/**
 * Picks the plural variant of a key for a language and count.
 *
 * @param {Record<string, string>} catalog Messages for one language.
 * @param {string} key Base key without plural suffix.
 * @param {number} count
 * @param {string} lang
 * @returns {string|undefined} The matching message, if the catalog has one.
 */
export function pluralMessage(catalog, key, count, lang) {
  let form = 'other';
  if (typeof Intl !== 'undefined' && typeof Intl.PluralRules === 'function') {
    form = new Intl.PluralRules(lang).select(count);
  }
  return catalog[`${key}-${form}`] ?? catalog[`${key}-other`];
}

/**
 * Controller resolving translated messages for one component instance.
 */
export class FinMessages {
  /**
   * @param {import('lit').ReactiveControllerHost} host Component instance.
   * @param {object} options
   * @param {string} options.component Component tag, e.g. `fin-button`.
   * @param {Record<string, Record<string, string>>} options.catalog Default catalogs by language.
   * @param {() => Record<string, string>|undefined} [options.getMessages] Overrides from the consumer.
   */
  constructor(host, { component, catalog, getMessages }) {
    /** @type {import('lit').ReactiveControllerHost} */
    this.host = host;
    this.component = component;
    this.catalog = catalog;
    this.getMessages = getMessages ?? (() => undefined);
    /** @type {string} */
    this.lang = FALLBACK_LANG;
    /** @private */
    this.cleanup = [];
    host.addController(this);
  }

  /**
   * Subscribes to language and resolver changes.
   */
  hostConnected() {
    this.updateLang();
    this.cleanup.push(
      observeLang(() => {
        if (this.updateLang()) {
          this.host.requestUpdate();
        }
      })
    );
    this.cleanup.push(
      onMessagesChange(() => {
        this.host.requestUpdate();
      })
    );
  }

  /**
   * Unsubscribes from global observers.
   */
  hostDisconnected() {
    for (const dispose of this.cleanup) {
      dispose();
    }
    this.cleanup = [];
  }

  /**
   * Recomputes the active language from the composed tree.
   *
   * @returns {boolean} Whether the language changed.
   */
  updateLang() {
    const next = getLang(/** @type {Node} */ (this.host));
    if (next === this.lang) {
      return false;
    }
    this.lang = next;
    return true;
  }

  /**
   * Returns the full key used by external resolvers.
   *
   * @param {string} key
   * @returns {string}
   */
  qualifiedKey(key) {
    return `fin-elements.${this.component}.${key}`;
  }

  /**
   * Resolves a message for the active language.
   *
   * @param {string} key
   * @param {Record<string, unknown>} [params]
   * @returns {string}
   */
  t(key, params) {
    const lang = resolveLang(this.lang, FALLBACK_LANG);
    const count = params?.count;
    const hasCount = typeof count === 'number';

    const overrides = this.getMessages() ?? {};
    const fromOverrides = this.pick(overrides, key, hasCount ? count : undefined, lang);
    if (fromOverrides !== undefined) {
      return interpolate(fromOverrides, params);
    }

    const resolver = getMessageResolver();
    if (resolver) {
      const external = resolver(this.qualifiedKey(key), params);
      if (external !== null && external !== undefined && external !== '') {
        return String(external);
      }
    }

    const active = this.catalog?.[lang];
    const fromActive = this.pick(active, key, hasCount ? count : undefined, lang);
    if (fromActive !== undefined) {
      return interpolate(fromActive, params);
    }

    const fallback = this.catalog?.[FALLBACK_LANG];
    const fromFallback = this.pick(fallback, key, hasCount ? count : undefined, lang);
    if (fromFallback !== undefined) {
      return interpolate(fromFallback, params);
    }

    if (isDev()) {
      console.warn(
        `[fin-elements] Missing message "${this.qualifiedKey(key)}" for language "${lang}".`
      );
    }
    return key;
  }

  /**
   * Looks a key up in one catalog, honouring plural variants when a count is
   * provided.
   *
   * @param {Record<string, string>|undefined} catalog
   * @param {string} key
   * @param {number|undefined} count
   * @param {string} lang
   * @returns {string|undefined}
   * @private
   */
  pick(catalog, key, count, lang) {
    if (!catalog) {
      return undefined;
    }
    const qualified = this.qualifiedKey(key);
    if (count !== undefined) {
      const plural = pluralMessage(catalog, key, count, lang);
      if (plural !== undefined) {
        return plural;
      }
      const pluralQualified = pluralMessage(catalog, qualified, count, lang);
      if (pluralQualified !== undefined) {
        return pluralQualified;
      }
    }
    return catalog[key] ?? catalog[qualified];
  }
}
