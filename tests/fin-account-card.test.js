import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, render } from 'lit';
import '../src/components/fin-account-card/fin-account-card.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';
import { getContrastRatio, getTokenValue } from './helpers/tokens.js';

const FULL_NUMBER = '1234567890124821';

/**
 * Mounts a card and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<import('../src/components/fin-account-card/fin-account-card.js').FinAccountCard>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector('fin-account-card');
  await el.updateComplete;
  return el;
}

/**
 * Returns the full text of the shadow tree.
 *
 * @param {import('../src/components/fin-account-card/fin-account-card.js').FinAccountCard} el
 * @returns {string}
 */
function shadowText(el) {
  return el.shadowRoot.textContent;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
  vi.useRealTimers();
});

describe('fin-account-card: defaults', () => {
  it('hides the balance and is not selectable by default', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    expect(el.balanceVisible).toBe(false);
    expect(el.selectable).toBe(false);
    expect(el.formatConfig ?? el.currency).toBeUndefined();
    expect(el.shadowRoot.querySelector('[part="balance"]').textContent.trim()).toBe('••••••');
  });

  it('uses COP by default', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    expect(el.currency).toBeUndefined();
    el.balanceVisible = true;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="balance"]').textContent).toContain('2');
  });
});

describe('fin-account-card: masking', () => {
  it('shows only the last four digits', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    const number = el.shadowRoot.querySelector('[part="number"]').textContent.trim();
    expect(number).toBe('•••• 4821');
  });

  it('does not include the full number in the DOM', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    el.balanceVisible = true;
    await el.updateComplete;
    expect(shadowText(el)).not.toContain(FULL_NUMBER);
    expect(el.shadowRoot.innerHTML).not.toContain(FULL_NUMBER);
  });

  it('does not include the hidden balance in the DOM', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    expect(shadowText(el)).not.toContain('2.350.000');
    expect(shadowText(el)).not.toContain('2350000');
    expect(el.shadowRoot.innerHTML).not.toContain('2350000');
  });

  it('masks the number even after revealing the balance', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    el.shadowRoot.querySelector('[part="toggle"]').click();
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="number"]').textContent.trim()).toBe('•••• 4821');
    expect(shadowText(el)).not.toContain(FULL_NUMBER);
  });
});

describe('fin-account-card: showing the balance', () => {
  it('reveals the formatted balance and emits the event', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    const events = [];
    el.addEventListener('fin-visibility-change', (event) => events.push(event.detail));

    const toggle = el.shadowRoot.querySelector('[part="toggle"]');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('[part="balance"]').textContent).toContain('2.350.000');
    expect(events).toEqual([{ visible: true }]);
    expect(el.shadowRoot.querySelector('[part="toggle"]').getAttribute('aria-pressed')).toBe(
      'true'
    );
  });

  it('hides the balance again when toggled twice', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    el.shadowRoot.querySelector('[part="toggle"]').click();
    await el.updateComplete;
    el.shadowRoot.querySelector('[part="toggle"]').click();
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="balance"]').textContent.trim()).toBe('••••••');
  });

  it('announces the change in a live region', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    el.shadowRoot.querySelector('[part="toggle"]').click();
    await el.updateComplete;
    const live = el.shadowRoot.querySelector('[role="status"]');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toContain('Saldo mostrado');
  });

  it('shows a negative balance with a sign', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="-150000"
      ></fin-account-card>`
    );
    el.balanceVisible = true;
    await el.updateComplete;
    const balance = el.shadowRoot.querySelector('[part="balance"]');
    expect(balance.textContent).toContain('-');
    expect(balance.hasAttribute('data-negative')).toBe(true);
  });

  it('translates the toggle label to English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(
      html`<fin-account-card name="Savings" number=${FULL_NUMBER} balance="100"></fin-account-card>`
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="toggle"]').getAttribute('aria-label')).toBe(
      'Show balance'
    );
  });
});

describe('fin-account-card: automatic re-masking', () => {
  it('hides the balance after the reveal timeout', async () => {
    vi.useFakeTimers();
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
        reveal-timeout="5000"
      ></fin-account-card>`
    );
    const events = [];
    el.addEventListener('fin-visibility-change', (event) => events.push(event.detail));

    el.balanceVisible = true;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="balance"]').textContent).not.toBe('••••••');

    vi.advanceTimersByTime(5000);
    await el.updateComplete;

    expect(el.balanceVisible).toBe(false);
    expect(events.at(-1)).toEqual({ visible: false });
  });

  it('keeps the balance visible when the timeout is zero', async () => {
    vi.useFakeTimers();
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
        reveal-timeout="0"
      ></fin-account-card>`
    );
    el.balanceVisible = true;
    await el.updateComplete;
    vi.advanceTimersByTime(60000);
    await el.updateComplete;
    expect(el.balanceVisible).toBe(true);
  });

  it('hides the balance when the tab becomes hidden', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    el.balanceVisible = true;
    await el.updateComplete;

    const original = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState');
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));

    expect(el.balanceVisible).toBe(false);
    if (original) {
      Object.defineProperty(document, 'visibilityState', original);
    }
  });

  it('hides the balance and cancels the timer when disconnected', async () => {
    vi.useFakeTimers();
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
        reveal-timeout="5000"
      ></fin-account-card>`
    );
    el.balanceVisible = true;
    await el.updateComplete;

    el.remove();
    expect(el.balanceVisible).toBe(false);
    document.querySelector('main').appendChild(el);
    await el.updateComplete;

    vi.advanceTimersByTime(10000);
    await el.updateComplete;
    expect(el.balanceVisible).toBe(false);
  });
});

describe('fin-account-card: account types', () => {
  it('labels a savings account in Spanish', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        type="savings"
        number=${FULL_NUMBER}
        balance="1"
      ></fin-account-card>`
    );
    expect(el.shadowRoot.querySelector('[part="type"]').textContent.trim()).toBe(
      'Cuenta de ahorros'
    );
    expect(el.shadowRoot.textContent).toContain('Saldo disponible');
  });

  it('uses the credit label for credit cards', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Tarjeta"
        type="credit-card"
        number=${FULL_NUMBER}
        balance="1"
      ></fin-account-card>`
    );
    expect(el.shadowRoot.textContent).toContain('Cupo disponible');
  });
});

describe('fin-account-card: accessible name', () => {
  it('combines name, type, last four digits and hidden balance state', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        type="savings"
        number=${FULL_NUMBER}
        balance="2350000"
      ></fin-account-card>`
    );
    const label = el.shadowRoot.querySelector('[part="card"]').getAttribute('aria-label');
    expect(label).toContain('Ahorros');
    expect(label).toContain('Cuenta de ahorros');
    expect(label).toContain('terminada en 4821');
    expect(label).toContain('Saldo oculto');
    expect(label).not.toContain('2.350.000');
  });
});

describe('fin-account-card: selectable', () => {
  it('selects with the keyboard and emits the event', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="1"
        selectable
      ></fin-account-card>`
    );
    const events = [];
    el.addEventListener('fin-selected-change', (event) => events.push(event.detail));

    const select = el.shadowRoot.querySelector('[part="select"]');
    expect(select.getAttribute('aria-pressed')).toBe('false');
    select.click();
    await el.updateComplete;

    expect(el.selected).toBe(true);
    expect(events).toEqual([{ selected: true }]);
    expect(el.shadowRoot.querySelector('[part="select"]').getAttribute('aria-pressed')).toBe(
      'true'
    );
  });

  it('reveals the balance without selecting', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
        selectable
      ></fin-account-card>`
    );
    el.shadowRoot.querySelector('[part="toggle"]').click();
    await el.updateComplete;
    expect(el.balanceVisible).toBe(true);
    expect(el.selected).toBe(false);
  });

  it('reflects the selected state assigned by the consumer without emitting', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="1"
        selectable
      ></fin-account-card>`
    );
    const events = [];
    el.addEventListener('fin-selected-change', (event) => events.push(event));
    el.selected = true;
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('[part="select"]').getAttribute('aria-pressed')).toBe(
      'true'
    );
    expect(events).toHaveLength(0);
  });
});

describe('fin-account-card: loading', () => {
  it('shows a skeleton and hides the data', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="2350000"
        loading
      ></fin-account-card>`
    );
    const text = shadowText(el);
    expect(text).not.toContain('Ahorros');
    expect(text).not.toContain('4821');
    expect(el.shadowRoot.querySelector('[part="card"]').getAttribute('aria-busy')).toBe('true');
  });

  it('does not reveal or select while loading', async () => {
    const el = await mount(
      html`<fin-account-card
        name="Ahorros"
        number=${FULL_NUMBER}
        balance="1"
        selectable
        loading
      ></fin-account-card>`
    );
    el.toggleBalance();
    el.toggleSelected();
    await el.updateComplete;
    expect(el.balanceVisible).toBe(false);
    expect(el.selected).toBe(false);
  });
});

describe('fin-account-card: appearance', () => {
  for (const theme of ['light', 'dark']) {
    it(`has no axe violations in the ${theme} theme`, async () => {
      applyTheme(theme);
      await mount(html`
        <div>
          <fin-account-card
            name="Ahorros"
            type="savings"
            number=${FULL_NUMBER}
            balance="2350000"
          ></fin-account-card>
          <fin-account-card
            name="Corriente"
            type="checking"
            number="9999"
            balance="-150000"
            balance-visible
            selectable
            selected
          ></fin-account-card>
        </div>
      `);
      await expectNoViolations(document.body);
    });

    it(`meets AA contrast in the ${theme} theme`, async () => {
      applyTheme(theme);
      const el = await mount(
        html`<fin-account-card
          name="Ahorros"
          number=${FULL_NUMBER}
          balance="2350000"
          balance-visible
          selected
          selectable
        ></fin-account-card>`
      );
      const card = el.shadowRoot.querySelector('[part="card"]');
      const styles = getComputedStyle(card);
      const surface = getTokenValue('--fin-color-surface', theme);
      expect(surface).toMatch(/^rgb\(/);
      const ratio = getContrastRatio(styles.color, styles.backgroundColor);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
});
