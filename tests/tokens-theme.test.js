import { expect, describe, it, beforeAll, afterAll } from 'vitest';
import { cdp } from 'vitest/browser';
import { LitElement, css, html as litHtml } from 'lit';
import { getTokenValue, toRgb, waitForStyles } from './helpers/tokens.js';

/**
 * An element that consumes semantic tokens in its Shadow DOM.
 */
class FinThemedElement extends LitElement {
  static styles = css`
    :host {
      display: block;
      color: var(--fin-color-text);
      background-color: var(--fin-color-surface);
      border-color: var(--fin-color-border);
    }
    .indicator {
      color: var(--fin-color-primary);
    }
  `;

  render() {
    return litHtml`<span class="indicator">themed</span>`;
  }
}

if (!customElements.get('fin-themed-element')) {
  customElements.define('fin-themed-element', FinThemedElement);
}

/**
 * Creates an element tree from HTML string, appends it to body and returns its root element.
 *
 * @param {string} markup
 * @returns {Promise<Element>}
 */
async function fixture(markup) {
  const container = document.createElement('div');
  container.innerHTML = markup;
  document.body.appendChild(container);
  const el = container.firstElementChild;
  if (el && typeof el.updateComplete === 'object') {
    await el.updateComplete;
  }
  await waitForStyles();
  return el;
}

/**
 * Sets the emulated `prefers-color-scheme` for the browser session.
 *
 * @param {'light'|'dark'|null} scheme
 * @returns {Promise<void>}
 */
async function emulateColorScheme(scheme) {
  const session = cdp();
  await session.send('Emulation.setEmulatedMedia', {
    features: scheme ? [{ name: 'prefers-color-scheme', value: scheme }] : [],
  });
}

describe('Design Tokens Theme & Shadow DOM Inheritance', () => {
  beforeAll(async () => {
    await waitForStyles();
  });

  afterAll(async () => {
    await emulateColorScheme(null);
    document.querySelectorAll('body > div').forEach((el) => el.remove());
  });

  it('inherits custom property overrides from an ancestor element', async () => {
    const container = await fixture(`
      <div style="--fin-color-primary: rgb(255, 0, 255);">
        <fin-themed-element></fin-themed-element>
      </div>
    `);

    const element = container.querySelector('fin-themed-element');
    await element.updateComplete;
    const indicator = element.shadowRoot.querySelector('.indicator');
    const computed = window.getComputedStyle(indicator);

    expect(computed.color).toBe('rgb(255, 0, 255)');
    container.parentElement.remove();
  });

  it('applies dark theme tokens when data-fin-theme="dark" is set on ancestor', async () => {
    const container = await fixture(`
      <div data-fin-theme="dark">
        <fin-themed-element></fin-themed-element>
      </div>
    `);

    const surface = window.getComputedStyle(container).getPropertyValue('--fin-color-surface');
    expect(toRgb(surface.trim())).toBe(getTokenValue('--fin-color-surface', 'dark'));
    container.parentElement.remove();
  });

  it('applies light theme tokens when data-fin-theme="light" is set on ancestor', async () => {
    const container = await fixture(`
      <div data-fin-theme="light">
        <fin-themed-element></fin-themed-element>
      </div>
    `);

    const surface = window.getComputedStyle(container).getPropertyValue('--fin-color-surface');
    expect(toRgb(surface.trim())).toBe(getTokenValue('--fin-color-surface', 'light'));
    container.parentElement.remove();
  });

  it('forced attribute theme wins over ancestor theme', async () => {
    const container = await fixture(`
      <div data-fin-theme="dark">
        <div id="nested" data-fin-theme="light">
          <fin-themed-element></fin-themed-element>
        </div>
      </div>
    `);

    const nested = container.querySelector('#nested');
    const surface = window.getComputedStyle(nested).getPropertyValue('--fin-color-surface');
    expect(toRgb(surface.trim())).toBe(getTokenValue('--fin-color-surface', 'light'));
    container.parentElement.remove();
  });

  it('applies the dark theme from prefers-color-scheme when no attribute is set', async () => {
    await emulateColorScheme('dark');
    try {
      const container = await fixture(`<div><fin-themed-element></fin-themed-element></div>`);
      const surface = window.getComputedStyle(container).getPropertyValue('--fin-color-surface');
      expect(matchMedia('(prefers-color-scheme: dark)').matches).toBe(true);
      expect(toRgb(surface.trim())).toBe(getTokenValue('--fin-color-surface', 'dark'));
      container.parentElement.remove();
    } finally {
      await emulateColorScheme(null);
    }
  });

  it('prefers the explicit attribute over a dark system preference', async () => {
    await emulateColorScheme('dark');
    try {
      const container = await fixture(`
        <div data-fin-theme="light">
          <fin-themed-element></fin-themed-element>
        </div>
      `);
      const surface = window.getComputedStyle(container).getPropertyValue('--fin-color-surface');
      expect(toRgb(surface.trim())).toBe(getTokenValue('--fin-color-surface', 'light'));
      container.parentElement.remove();
    } finally {
      await emulateColorScheme(null);
    }
  });
});
