import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-button/fin-button.js';
import { getContrastRatio, waitForStyles, getTokenValue } from './helpers/tokens.js';

const variants = ['primary', 'secondary', 'ghost', 'danger'];

/**
 * Renders the variants for one theme and returns their contrast ratios.
 *
 * @param {'light'|'dark'} theme
 * @returns {Promise<{variant: string, ratio: number}[]>}
 */
async function measure(theme) {
  document.documentElement.setAttribute('data-fin-theme', theme);
  const main = document.createElement('main');
  main.style.backgroundColor = getTokenValue('--fin-color-surface', theme);
  document.body.appendChild(main);
  render(
    html`
      <div>
        ${variants.map((variant) => html`<fin-button variant=${variant}>Label</fin-button>`)}
      </div>
    `,
    main
  );

  const buttons = [...main.querySelectorAll('fin-button')];
  await Promise.all(buttons.map((el) => el.updateComplete));
  await waitForStyles();

  return buttons.map((el, index) => {
    const button = el.shadowRoot.querySelector('button');
    const styles = getComputedStyle(button);
    return {
      variant: variants[index],
      ratio: getContrastRatio(styles.color, resolveBackground(button)),
    };
  });
}

/**
 * Resolves the effective background of an element, walking up the composed tree
 * until a non-transparent color is found. A transparent button sits on the page
 * surface, so measuring it as black would report a false failure.
 *
 * @param {Element} element
 * @returns {string}
 */
function resolveBackground(element) {
  let node = element;
  while (node) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color)) {
      return color;
    }
    if (node.parentElement) {
      node = node.parentElement;
    } else {
      const root = node.getRootNode?.();
      node = root instanceof ShadowRoot ? root.host : null;
    }
  }
  return 'rgb(255, 255, 255)';
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-fin-theme');
});

describe('fin-button contrast', () => {
  for (const theme of ['light', 'dark']) {
    it(`meets AA contrast for every variant in the ${theme} theme`, async () => {
      const results = await measure(theme);
      for (const { variant, ratio } of results) {
        expect(ratio, `${variant} in ${theme}: ${ratio}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it('resolves the primary background from tokens', () => {
    const primary = getTokenValue('--fin-color-primary', 'light');
    expect(primary).toMatch(/^rgb\(/);
  });
});
