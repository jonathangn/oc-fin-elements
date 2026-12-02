#!/usr/bin/env node
/**
 * Generates `dist/locales/locales.json` from the component message catalogs.
 *
 * Each component keeps its messages in `src/components/fin-<name>/messages.js`
 * as plain data, so this script can import them in Node without a DOM.
 */

import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildLocales, findParityIssues } from '../src/core/i18n/catalog-utils.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const componentsDir = resolve(root, 'src/components');
const outputDir = resolve(root, 'dist/locales');
const outputFile = resolve(outputDir, 'locales.json');

/**
 * Imports every component catalog module.
 *
 * @returns {Promise<{component: string, catalog: Record<string, Record<string, string>>}[]>}
 */
async function loadCatalogs() {
  if (!existsSync(componentsDir)) {
    return [];
  }
  const entries = [];
  for (const dirent of readdirSync(componentsDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) {
      continue;
    }
    const messagesFile = resolve(componentsDir, dirent.name, 'messages.js');
    if (!existsSync(messagesFile)) {
      continue;
    }
    const module = await import(pathToFileURL(messagesFile).href);
    if (module.catalog) {
      entries.push({ component: dirent.name, catalog: module.catalog });
    }
  }
  return entries.sort((a, b) => a.component.localeCompare(b.component));
}

const entries = await loadCatalogs();

const parityIssues = findParityIssues(entries);
if (parityIssues.length > 0) {
  console.error('[build-locales] Catalogs are not in parity:');
  for (const issue of parityIssues) {
    console.error(`  - ${issue}`);
  }
  process.exit(1);
}

const locales = buildLocales(entries);
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, `${JSON.stringify(locales, null, 2)}\n`, 'utf8');

const keyCount = Object.values(locales).reduce(
  (total, messages) => total + Object.keys(messages).length,
  0
);
console.log(
  `[build-locales] Wrote ${Object.keys(locales).length} languages and ${keyCount} keys from ${entries.length} components.`
);
