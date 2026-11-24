/**
 * External message resolver registration.
 *
 * The core never depends on `@open-cells/localize`. Instead it exposes
 * `setMessageResolver()`, and the optional `fin-elements/open-cells` entry point
 * registers a function that consults the host application's localize store.
 */

/** @type {((key: string, params?: object) => string|null|undefined)|null} */
let messageResolver = null;

/** @type {Set<() => void>} */
const changeListeners = new Set();

/**
 * Registers the function used to look up messages in the host application.
 *
 * @param {((key: string, params?: object) => string|null|undefined)|null} resolver
 */
export function setMessageResolver(resolver) {
  messageResolver = typeof resolver === 'function' ? resolver : null;
  notifyMessagesChange();
}

/**
 * Returns the registered external resolver, if any.
 *
 * @returns {((key: string, params?: object) => string|null|undefined)|null}
 */
export function getMessageResolver() {
  return messageResolver;
}

/**
 * Registers a listener called when the external resolver is replaced.
 *
 * @param {() => void} listener
 * @returns {() => void} Unregister function.
 */
export function onMessagesChange(listener) {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

/**
 * Notifies listeners that externally resolved messages changed and components
 * must re-render. Used by the Open Cells adapter on locale resource events.
 */
export function notifyMessagesChange() {
  for (const listener of changeListeners) {
    listener();
  }
}
