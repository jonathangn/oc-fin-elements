/**
 * Language resolution for fin-elements.
 *
 * The language of a component comes from the closest `lang` attribute in its
 * composed tree (crossing shadow roots), then from `<html lang>`, and finally
 * from the library fallback. Regional variants fall back to their base
 * language, and unsupported languages fall back to the fallback language.
 *
 * A single `MutationObserver` on `document` watches `lang` changes and notifies
 * every registered listener, so components do not each observe their ancestors.
 */

export const FALLBACK_LANG = 'es';

const SUPPORTED_LANGS = new Set(['es', 'en']);

const listeners = new Set();

let observer = null;

/** @type {WeakSet<object>} */
const observedRoots = new WeakSet();

/**
 * Returns the base language of a tag, e.g. `es-CO` -> `es`.
 *
 * @param {string|null|undefined} lang
 * @returns {string} Base language in lower case, or an empty string.
 */
export function baseLang(lang) {
  if (!lang) {
    return '';
  }
  return lang.trim().toLowerCase().split('-')[0];
}

/**
 * Picks the language to render with: the requested one when supported,
 * otherwise the provided fallback.
 *
 * @param {string|null|undefined} lang
 * @param {string} [fallback] Language used when `lang` is unsupported.
 * @returns {string} A supported base language.
 */
export function resolveLang(lang, fallback = FALLBACK_LANG) {
  const base = baseLang(lang);
  if (SUPPORTED_LANGS.has(base)) {
    return base;
  }
  const fallbackBase = baseLang(fallback);
  return SUPPORTED_LANGS.has(fallbackBase) ? fallbackBase : FALLBACK_LANG;
}

/**
 * Finds the closest `lang` declared on the composed tree of a node.
 *
 * Walks the node, then its shadow-including ancestors, then the host's light
 * DOM ancestors, so a `lang` on any container or shadow host applies.
 *
 * @param {Node|null} start Node to start from.
 * @returns {string|null} The declared language or `null`.
 */
export function findClosestLang(start) {
  let node = start;
  while (node) {
    if (node instanceof Element) {
      const lang = node.getAttribute('lang');
      if (lang) {
        return lang;
      }
    }

    if (node.parentNode) {
      node = node.parentNode;
      continue;
    }

    // Reached the top of a shadow root: continue from its host.
    const root = node.getRootNode?.();
    node = root instanceof ShadowRoot ? root.host : null;
  }
  return null;
}

/**
 * Resolves the language for a node: closest `lang` in the composed tree, then
 * `<html lang>`, then the fallback language.
 *
 * @param {Node|null} node
 * @param {string} [fallback]
 * @returns {string} Supported base language.
 */
export function getLang(node, fallback = FALLBACK_LANG) {
  const closest = findClosestLang(node);
  if (closest) {
    return resolveLang(closest, fallback);
  }
  const htmlLang = typeof document === 'undefined' ? null : document.documentElement.lang;
  return resolveLang(htmlLang, fallback);
}

/**
 * Starts observing `lang` changes if that has not happened yet.
 */
function startObserving() {
  if (observer || typeof MutationObserver === 'undefined' || typeof document === 'undefined') {
    return;
  }
  observer = new MutationObserver((records) => {
    const relevant = records.some(
      (record) => record.type === 'attributes' && record.attributeName === 'lang'
    );
    if (relevant) {
      notifyLangChange();
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
    subtree: true,
  });
}

/**
 * Notifies every registered listener that the language may have changed.
 */
export function notifyLangChange() {
  for (const listener of listeners) {
    listener();
  }
}

/**
 * Registers a listener invoked when a `lang` attribute changes anywhere in the
 * document. The same listener reference is only registered once.
 *
 * @param {() => void} listener
 * @returns {() => void} Unregister function.
 */
export function observeLang(listener) {
  startObserving();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Observes `lang` changes inside a shadow root too.
 *
 * `document` observation does not see attribute changes inside open shadow
 * roots, so components call this with their own root. Roots are only observed
 * once, and the observer lives as long as the root.
 *
 * @param {ShadowRoot|Document} root
 */
export function observeLangInRoot(root) {
  if (!root || observedRoots.has(root) || typeof MutationObserver === 'undefined') {
    return;
  }
  observedRoots.add(root);
  const rootObserver = new MutationObserver((records) => {
    const relevant = records.some(
      (record) => record.type === 'attributes' && record.attributeName === 'lang'
    );
    if (relevant) {
      notifyLangChange();
    }
  });
  rootObserver.observe(root, {
    attributes: true,
    attributeFilter: ['lang'],
    subtree: true,
  });
}
