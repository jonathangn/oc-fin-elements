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
