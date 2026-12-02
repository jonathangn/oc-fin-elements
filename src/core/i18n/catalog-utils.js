/**
 * Catalog helpers shared by the build script and the tests.
 *
 * Catalogs are plain data modules (`src/components/fin-<name>/messages.js`) so
 * Node can import them without a DOM. Keys are stored short inside a component
 * and qualified with `fin-elements.<component>.` when published.
 */

export const LOCALES_PREFIX = 'fin-elements';

/**
 * Qualifies a short message key with its component.
 *
 * @param {string} component Component tag, e.g. `fin-button`.
 * @param {string} key Short key, e.g. `loading`.
 * @returns {string}
 */
export function qualifyKey(component, key) {
  return `${LOCALES_PREFIX}.${component}.${key}`;
}

/**
 * Builds the language → qualified key → text map published as `locales.json`.
 *
 * @param {{component: string, catalog: Record<string, Record<string, string>>}[]} entries
 * @returns {Record<string, Record<string, string>>}
 */
export function buildLocales(entries) {
  /** @type {Record<string, Record<string, string>>} */
  const locales = {};
  for (const { component, catalog } of entries) {
    for (const [lang, messages] of Object.entries(catalog)) {
      locales[lang] ??= {};
      for (const [key, text] of Object.entries(messages)) {
        locales[lang][qualifyKey(component, key)] = text;
      }
    }
  }
  for (const lang of Object.keys(locales)) {
    locales[lang] = Object.fromEntries(
      Object.entries(locales[lang]).sort(([a], [b]) => a.localeCompare(b))
    );
  }
  return locales;
}

/**
 * Lists the keys each language is missing compared with the union of all
 * languages, so a catalog that is not fully translated fails loudly.
 *
 * @param {{component: string, catalog: Record<string, Record<string, string>>}[]} entries
 * @returns {string[]} Human-readable mismatches; empty when every catalog is complete.
 */
export function findParityIssues(entries) {
  const issues = [];
  for (const { component, catalog } of entries) {
    const languages = Object.keys(catalog);
    const allKeys = new Set();
    for (const messages of Object.values(catalog)) {
      for (const key of Object.keys(messages)) {
        allKeys.add(key);
      }
    }
    for (const lang of languages) {
      for (const key of allKeys) {
        if (!(key in catalog[lang])) {
          issues.push(`${component}: "${key}" is missing in "${lang}"`);
        }
      }
    }
  }
  return issues;
}
