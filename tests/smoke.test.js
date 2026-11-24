import { expect, describe, it, beforeEach } from 'vitest';
import { LitElement, css, html as litHtml } from 'lit';

/**
 * Minimal inline Lit component for testing the pipeline.
 */
class FinSmokeTestElement extends LitElement {
  static properties = {
    greeting: { type: String },
  };

  static styles = css`
    :host {
      display: block;
      color: var(--fin-color-primary, #000);
    }
  `;

  constructor() {
    super();
    this.greeting = 'Hello, Fin-UI!';
  }

  render() {
    return litHtml`<p class="message">${this.greeting}</p>`;
  }
}

if (!customElements.get('fin-smoke-test')) {
  customElements.define('fin-smoke-test', FinSmokeTestElement);
}

/**
 * Mounts an element in the document and returns it, cleaning up after each test.
 *
 * @param {string} html
 * @returns {Promise<Element>}
 */
async function fixture(html) {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  const el = container.firstElementChild;
  // Wait for Lit update cycle
  if (el && typeof el.updateComplete === 'object') {
    await el.updateComplete;
  }
  return el;
}

describe('Fin-UI Smoke Test', () => {
  let el;
  let container;

  beforeEach(async () => {
    el = await fixture('<fin-smoke-test></fin-smoke-test>');
    container = el.parentElement;
  });

  it('renders inline LitElement within Shadow DOM', async () => {
    expect(el).toBeTruthy();
    expect(el.shadowRoot).toBeTruthy();
    const p = el.shadowRoot.querySelector('.message');
    expect(p).toBeTruthy();
    expect(p.textContent).toBe('Hello, Fin-UI!');
    document.body.removeChild(container);
  });

  it('updates greeting property reactively', async () => {
    el.greeting = 'Updated!';
    await el.updateComplete;
    const p = el.shadowRoot.querySelector('.message');
    expect(p.textContent).toBe('Updated!');
    document.body.removeChild(container);
  });
});
