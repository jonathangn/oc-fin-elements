import axe from 'axe-core';

/**
 * Runs axe-core against a container and returns its violations.
 *
 * @param {Element} container Element to audit, including its shadow roots.
 * @param {object} [options] Extra axe options.
 * @returns {Promise<object[]>} Violations found.
 */
export async function getAxeViolations(container, options = {}) {
  const results = await axe.run(container, {
    resultTypes: ['violations'],
    ...options,
  });
  return results.violations;
}

/**
 * Formats axe violations into a readable failure message.
 *
 * @param {object[]} violations
 * @returns {string}
 */
export function formatViolations(violations) {
  return violations
    .map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.html).join('\n  ')}`)
    .join('\n');
}

/**
 * Asserts that axe finds no violations, reporting the offending nodes.
 *
 * @param {Element} container
 * @param {object} [options]
 * @returns {Promise<void>}
 */
export async function expectNoViolations(container, options = {}) {
  const violations = await getAxeViolations(container, options);
  if (violations.length > 0) {
    throw new Error(`axe violations:\n${formatViolations(violations)}`);
  }
}

/**
 * Applies a theme to the document, including its surface background.
 *
 * The components use semantic tokens for text and surfaces, so a themed audit
 * must also paint the page surface. Otherwise light text is measured against
 * the default white page and reports a contrast failure that does not exist in
 * a real themed page.
 *
 * @param {'light'|'dark'} theme
 * @returns {void}
 */
export function applyTheme(theme) {
  document.documentElement.setAttribute('data-fin-theme', theme);
  const probe = document.createElement('div');
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const surface = getComputedStyle(probe).getPropertyValue('--fin-color-surface').trim();
  probe.remove();
  document.body.style.backgroundColor = surface || (theme === 'dark' ? '#0f172a' : '#ffffff');
}

/**
 * Removes the theme applied by `applyTheme`.
 *
 * @returns {void}
 */
export function resetTheme() {
  document.documentElement.removeAttribute('data-fin-theme');
  document.body.style.backgroundColor = '';
}
