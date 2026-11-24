/**
 * Optional Open Cells adapter.
 *
 * Importing `fin-elements/open-cells` connects the library message lookup with
 * `@open-cells/localize`. The core never imports localize itself, so the adapter
 * is the only place that knows about it, and installing it is optional.
 *
 * The adapter does not request resources: loading texts belongs to the host
 * application. It only re-renders components when localize reports that its
 * resources or language changed.
 */

import { t } from '@open-cells/localize';
import { notifyMessagesChange, setMessageResolver } from '../core/i18n/resolver.js';

const LOCALE_EVENTS = ['app-localize-resources-loaded', 'app-localize-status-change'];

/**
 * Resolves a message through `@open-cells/localize`, returning `null` so the
 * component falls back to its own catalog when the app does not define the key.
 *
 * @param {string} key Qualified key, e.g. `fin-elements.fin-button.loading`.
 * @param {Record<string, unknown>} [params]
 * @returns {string|null}
 */
export function localizeResolver(key, params) {
  const value = t(key, params);
  return value ?? null;
}

/**
 * Activates the adapter.
 *
 * @returns {() => void} Deactivates the adapter and removes its listeners.
 */
export function connectOpenCells() {
  setMessageResolver(localizeResolver);

  const onLocaleChange = () => {
    notifyMessagesChange();
  };
  for (const eventName of LOCALE_EVENTS) {
    window.addEventListener(eventName, onLocaleChange);
  }

  return () => {
    for (const eventName of LOCALE_EVENTS) {
      window.removeEventListener(eventName, onLocaleChange);
    }
    setMessageResolver(null);
  };
}

connectOpenCells();
