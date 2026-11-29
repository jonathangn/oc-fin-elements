import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';
import { userEvent } from 'vitest/browser';
import '../src/components/fin-transaction-list/fin-transaction-list.js';
import { catalog } from '../src/components/fin-transaction-list/messages.js';
import { findParityIssues } from '../src/core/i18n/catalog-utils.js';
import { setClock } from '../src/core/format/date.js';
import { applyTheme, expectNoViolations, resetTheme } from './helpers/a11y.js';

const TODAY = '2026-03-03';
const YESTERDAY = '2026-03-02';

const TWO_DAYS = [
  { id: 'tx-a', description: 'Uno', amount: '-1000', date: TODAY },
  { id: 'tx-b', description: 'Dos', amount: '2000', date: TODAY },
  { id: 'tx-c', description: 'Tres', amount: '-3000', date: TODAY },
  { id: 'tx-d', description: 'Cuatro', amount: '-4000', date: YESTERDAY },
  { id: 'tx-e', description: 'Cinco', amount: '5000', date: YESTERDAY },
];

/**
 * Mounts a list inside a main landmark and waits for its first render.
 *
 * @param {import('lit').TemplateResult} template
 * @returns {Promise<import('../src/components/fin-transaction-list/fin-transaction-list.js').FinTransactionList>}
 */
async function mount(template) {
  let main = document.querySelector('main');
  if (!main) {
    main = document.createElement('main');
    document.body.appendChild(main);
  }
  render(template, main);
  const el = main.querySelector('fin-transaction-list');
  await el.updateComplete;
  return el;
}

/**
 * Returns the movement rows in render order.
 *
 * @param {import('../src/components/fin-transaction-list/fin-transaction-list.js').FinTransactionList} el
 * @returns {HTMLElement[]}
 */
function rowsOf(el) {
  return [...el.shadowRoot.querySelectorAll('[part="item"]')];
}

/**
 * Returns the description text of every row.
 *
 * @param {import('../src/components/fin-transaction-list/fin-transaction-list.js').FinTransactionList} el
 * @returns {string[]}
 */
function descriptionsOf(el) {
  return rowsOf(el).map((row) => row.querySelector('[part="description"]').textContent.trim());
}

/**
 * Returns the group headings in render order.
 *
 * @param {import('../src/components/fin-transaction-list/fin-transaction-list.js').FinTransactionList} el
 * @returns {string[]}
 */
function headingsOf(el) {
  return [...el.shadowRoot.querySelectorAll('[part="group-heading"]')].map((heading) =>
    heading.textContent.trim()
  );
}

/**
 * Builds a `YYYY-MM-DD` key an offset of days before the fixed clock.
 *
 * @param {number} offset
 * @returns {string}
 */
function dayOffset(offset) {
  return new Date(Date.UTC(2026, 2, 3) - offset * 86400000).toISOString().slice(0, 10);
}

beforeEach(() => {
  setClock(() => new Date(2026, 2, 3, 12, 0, 0));
});

afterEach(() => {
  setClock();
  document.body.innerHTML = '';
  document.documentElement.lang = 'es';
  resetTheme();
});

describe('fin-transaction-list: defaults and API', () => {
  it('uses COP and es-CO by default and is not selectable', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Café', amount: '-85000', date: TODAY }]}
      ></fin-transaction-list>`
    );
    expect(el.selectable).toBe(false);
    expect(el.skeletonCount).toBe(5);
    const amount = el.shadowRoot.querySelector('[part="amount"]').textContent;
    expect(amount).toContain('$');
    expect(amount).toContain('85.000');
  });

  it('exposes group, item and row CSS parts', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelector('[part="list"]')).not.toBeNull();
    expect(el.shadowRoot.querySelectorAll('[part="group"]').length).toBe(2);
    expect(el.shadowRoot.querySelectorAll('[part="group-heading"]').length).toBe(2);
    expect(rowsOf(el)[0].querySelector('[part="description"]')).not.toBeNull();
    expect(rowsOf(el)[0].querySelector('[part="amount"]')).not.toBeNull();
    expect(rowsOf(el)[0].querySelector('[part="date"]')).not.toBeNull();
  });
});

describe('fin-transaction-list: day grouping', () => {
  it('groups two days with Hoy and Ayer headings and 3 + 2 rows', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    expect(headingsOf(el)).toEqual(['Hoy', 'Ayer']);
    const groups = [...el.shadowRoot.querySelectorAll('[part="group"]')];
    expect(groups[0].querySelectorAll('[part="item"]').length).toBe(3);
    expect(groups[1].querySelectorAll('[part="item"]').length).toBe(2);
  });

  it('keeps the received order and opens a new group on every day change', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[
          { id: '1', description: 'Primero', amount: '1', date: TODAY },
          { id: '2', description: 'Segundo', amount: '1', date: YESTERDAY },
          { id: '3', description: 'Tercero', amount: '1', date: TODAY },
        ]}
      ></fin-transaction-list>`
    );
    expect(descriptionsOf(el)).toEqual(['Primero', 'Segundo', 'Tercero']);
    expect(headingsOf(el)).toEqual(['Hoy', 'Ayer', 'Hoy']);
    expect(el.shadowRoot.querySelectorAll('[part="group"]').length).toBe(3);
  });

  it('renders one heading per group', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelectorAll('h3[part="group-heading"]').length).toBe(
      el.shadowRoot.querySelectorAll('[part="group"]').length
    );
  });

  it('recomputes the groups when a transaction date changes', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    el.transactions = TWO_DAYS.map((transaction) => ({ ...transaction, date: TODAY }));
    await el.updateComplete;
    expect(headingsOf(el)).toEqual(['Hoy']);
  });
});

describe('fin-transaction-list: signed amount and status', () => {
  it('shows the negative sign and an accessible expense word for an expense', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Supermercado', amount: '-85000', date: TODAY }]}
      ></fin-transaction-list>`
    );
    const row = rowsOf(el)[0];
    const amount = row.querySelector('[part="amount"]').textContent;
    expect(amount).toMatch(/[-−]/);
    expect(amount).toContain('85.000');
    expect(row.textContent).toContain('egreso');
  });

  it('shows the positive sign and an accessible income word for income', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Nómina', amount: '120000', date: TODAY }]}
      ></fin-transaction-list>`
    );
    const row = rowsOf(el)[0];
    const amount = row.querySelector('[part="amount"]').textContent;
    expect(amount).toContain('+');
    expect(amount).toContain('120.000');
    expect(row.textContent).toContain('ingreso');
  });

  it('labels a pending movement in Spanish', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[
          { id: 'x', description: 'Pago', amount: '-85000', date: TODAY, status: 'pending' },
        ]}
      ></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelector('[part="status"]').textContent.trim()).toBe('Pendiente');
  });

  it('labels a failed movement', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Pago', amount: '-1', date: TODAY, status: 'failed' }]}
      ></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelector('[part="status"]').textContent.trim()).toBe('Fallido');
  });

  it('labels a pending movement in English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Payment', amount: '-1', date: TODAY, status: 'pending' }]}
      ></fin-transaction-list>`
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('[part="status"]').textContent.trim()).toBe('Pending');
  });

  it('shows no status label for completed or missing status', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[
          { id: 'x', description: 'Uno', amount: '1', date: TODAY, status: 'completed' },
          { id: 'y', description: 'Dos', amount: '1', date: TODAY },
        ]}
      ></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelector('[part="status"]')).toBeNull();
  });
});

describe('fin-transaction-list: loading', () => {
  it('shows skeleton rows, announces loading and hides the movements', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS} loading></fin-transaction-list>`
    );
    const list = el.shadowRoot.querySelector('[part="list"]');
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(el.shadowRoot.querySelectorAll('.skeleton-row').length).toBe(5);
    expect(rowsOf(el).length).toBe(0);
    const live = el.shadowRoot.querySelector('[role="status"]');
    expect(live.textContent.trim()).toBe('Cargando movimientos');
    expect(
      el.shadowRoot.querySelectorAll('.skeleton-row')[0].closest('[aria-hidden="true"]')
    ).not.toBeNull();
  });

  it('honours skeleton-count', async () => {
    const el = await mount(
      html`<fin-transaction-list loading skeleton-count="2"></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelectorAll('.skeleton-row').length).toBe(2);
  });

  it('takes priority over error and empty states', async () => {
    const el = await mount(
      html`<fin-transaction-list loading error="Falla" .transactions=${[]}></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelector('fin-alert')).toBeNull();
    expect(el.shadowRoot.querySelectorAll('.skeleton-row').length).toBe(5);
  });
});

describe('fin-transaction-list: empty', () => {
  it('shows the default message in Spanish', async () => {
    const el = await mount(html`<fin-transaction-list .transactions=${[]}></fin-transaction-list>`);
    expect(el.shadowRoot.textContent).toContain('Aún no tienes movimientos');
  });

  it('shows the default message in English', async () => {
    document.documentElement.lang = 'en';
    const el = await mount(html`<fin-transaction-list .transactions=${[]}></fin-transaction-list>`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain("You don't have any transactions yet");
  });

  it('shows custom slot content instead of the default message', async () => {
    const el = await mount(html`
      <fin-transaction-list .transactions=${[]}>
        <p slot="empty">Sin movimientos este mes</p>
      </fin-transaction-list>
    `);
    const slot = el.shadowRoot.querySelector('slot[name="empty"]');
    const assigned = slot.assignedElements();
    expect(assigned).toHaveLength(1);
    expect(assigned[0].textContent).toContain('Sin movimientos este mes');
    expect(slot.assignedNodes({ flatten: true })).not.toHaveLength(0);
  });
});

describe('fin-transaction-list: error', () => {
  it('shows an error alert, hides the movements and emits fin-retry', async () => {
    const el = await mount(
      html`<fin-transaction-list
        error="No pudimos cargar tus movimientos"
        .transactions=${TWO_DAYS}
      ></fin-transaction-list>`
    );
    const alert = el.shadowRoot.querySelector('fin-alert');
    await alert.updateComplete;
    expect(alert.variant).toBe('error');
    expect(el.shadowRoot.querySelector('fin-alert').textContent).toContain(
      'No pudimos cargar tus movimientos'
    );
    expect(alert.shadowRoot.querySelector('[part="container"]').getAttribute('role')).toBe('alert');
    expect(rowsOf(el).length).toBe(0);
    expect(el.shadowRoot.querySelector('.skeleton-row')).toBeNull();

    let retries = 0;
    el.addEventListener('fin-retry', () => {
      retries += 1;
    });
    const retry = el.shadowRoot.querySelector('fin-button');
    await retry.updateComplete;
    retry.shadowRoot.querySelector('button').click();
    expect(retries).toBe(1);
  });

  it('renders the retry label from the catalog', async () => {
    const el = await mount(html`<fin-transaction-list error="Falla"></fin-transaction-list>`);
    const retry = el.shadowRoot.querySelector('fin-button');
    expect(retry.textContent.trim()).toBe('Reintentar');
  });
});

describe('fin-transaction-list: selection', () => {
  it('renders rows as buttons with a one-sentence accessible name', async () => {
    const el = await mount(
      html`<fin-transaction-list
        selectable
        .transactions=${[{ id: 'x', description: 'Supermercado', amount: '-85000', date: TODAY }]}
      ></fin-transaction-list>`
    );
    const button = el.shadowRoot.querySelector('button.row');
    expect(button).not.toBeNull();
    const label = button.getAttribute('aria-label');
    expect(label).toContain('Supermercado');
    expect(label).toContain('egreso');
    expect(label).toContain('85.000');
    expect(label).toContain('3 de marzo');
  });

  it('emits fin-transaction-select on click with the received transaction', async () => {
    const el = await mount(
      html`<fin-transaction-list selectable .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    const events = [];
    el.addEventListener('fin-transaction-select', (event) => events.push(event.detail.transaction));
    el.shadowRoot.querySelectorAll('button.row')[1].click();
    expect(events).toHaveLength(1);
    expect(events[0]).toBe(TWO_DAYS[1]);
  });

  it('emits fin-transaction-select when pressing Enter on a focused row', async () => {
    const el = await mount(
      html`<fin-transaction-list selectable .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    const events = [];
    el.addEventListener('fin-transaction-select', (event) => events.push(event.detail.transaction));

    const button = el.shadowRoot.querySelector('button.row');
    button.focus();
    expect(el.shadowRoot.activeElement).toBe(button);
    await userEvent.keyboard('{Enter}');

    expect(events).toHaveLength(1);
    expect(events[0].id).toBe('tx-a');
  });

  it('includes the pending status in the accessible name', async () => {
    const el = await mount(
      html`<fin-transaction-list
        selectable
        .transactions=${[
          { id: 'x', description: 'Pago', amount: '-85000', date: TODAY, status: 'pending' },
        ]}
      ></fin-transaction-list>`
    );
    const label = el.shadowRoot.querySelector('button.row').getAttribute('aria-label');
    expect(label).toContain('Pendiente');
    expect(label).toContain('Pago');
  });

  it('emits fin-transaction-select when pressing Space on a focused row', async () => {
    const el = await mount(
      html`<fin-transaction-list selectable .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    const events = [];
    el.addEventListener('fin-transaction-select', (event) => events.push(event.detail.transaction));

    const button = el.shadowRoot.querySelector('button.row');
    button.focus();
    await userEvent.keyboard(' ');

    expect(events).toHaveLength(1);
    expect(events[0].id).toBe('tx-a');
  });

  it('does not make rows focusable when not selectable', async () => {
    const el = await mount(
      html`<fin-transaction-list .transactions=${TWO_DAYS}></fin-transaction-list>`
    );
    expect(el.shadowRoot.querySelectorAll('button').length).toBe(0);
    expect(
      el.shadowRoot.querySelectorAll('a[href], input, select, textarea, [tabindex]').length
    ).toBe(0);
  });

  it('reads a row as one sentence without an explicit aria-label', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[{ id: 'x', description: 'Supermercado', amount: '-85000', date: TODAY }]}
      ></fin-transaction-list>`
    );
    const row = rowsOf(el)[0].querySelector('.row');
    expect(row.hasAttribute('aria-label')).toBe(false);
    const text = row.textContent.replace(/\s+/g, ' ').trim();
    expect(text).toContain('Supermercado');
    expect(text).toContain('egreso');
    expect(text).toContain('85.000');
    expect(text).toContain('3 de marzo');
    expect(row.querySelector('.visually-hidden').textContent).toBe('egreso');
  });
});

describe('fin-transaction-list: performance', () => {
  it('renders 200 movements within a generous budget', async () => {
    const transactions = Array.from({ length: 200 }, (_, index) => ({
      id: `tx-${index}`,
      description: `Movimiento ${index}`,
      amount: index % 2 === 0 ? '1000' : '-1000',
      date: dayOffset(Math.floor(index / 10)),
    }));

    const started = performance.now();
    const el = await mount(
      html`<fin-transaction-list .transactions=${transactions}></fin-transaction-list>`
    );
    const elapsed = performance.now() - started;

    expect(rowsOf(el).length).toBe(200);
    expect(el.shadowRoot.querySelectorAll('[part="group"]').length).toBe(20);
    expect(elapsed).toBeLessThan(5000);
  });
});

describe('fin-transaction-list: i18n catalog', () => {
  it('has the same keys in es and en', () => {
    expect(findParityIssues([{ component: 'fin-transaction-list', catalog }])).toEqual([]);
  });

  it('defines every required key in both languages', () => {
    const required = [
      'loading',
      'empty',
      'retry',
      'status-pending',
      'status-failed',
      'type-income',
      'type-expense',
      'row-label',
    ];
    expect(Object.keys(catalog.es).sort()).toEqual(required.sort());
    expect(Object.keys(catalog.en).sort()).toEqual(required.sort());
  });
});

describe('fin-transaction-list: responsive', () => {
  it('does not overflow or clip the amount at a narrow width', async () => {
    const el = await mount(
      html`<fin-transaction-list
        .transactions=${[
          {
            id: 'x',
            description: 'Supermercado con un nombre bastante largo',
            amount: '-1234567890',
            date: TODAY,
          },
        ]}
      ></fin-transaction-list>`
    );
    el.style.width = '320px';
    await el.updateComplete;
    const amount = el.shadowRoot.querySelector('[part="amount"]');
    const list = el.shadowRoot.querySelector('[part="list"]');
    expect(amount.getBoundingClientRect().right).toBeLessThanOrEqual(
      list.getBoundingClientRect().right + 1
    );
    expect(amount.scrollWidth).toBeLessThanOrEqual(amount.clientWidth + 1);
    expect(el.scrollWidth).toBeLessThanOrEqual(321);
  });
});

describe('fin-transaction-list: appearance and accessibility', () => {
  for (const theme of ['light', 'dark']) {
    it(`has no axe violations in the ${theme} theme`, async () => {
      applyTheme(theme);
      const el = await mount(html`
        <div>
          <fin-transaction-list
            .transactions=${[
              { id: 'a', description: 'Supermercado', amount: '-85000', date: TODAY },
              { id: 'b', description: 'Nómina', amount: '3200000', date: TODAY },
              {
                id: 'c',
                description: 'Pago tarjeta',
                amount: '-450000',
                date: YESTERDAY,
                status: 'failed',
              },
            ]}
          ></fin-transaction-list>
          <fin-transaction-list selectable .transactions=${TWO_DAYS}></fin-transaction-list>
          <fin-transaction-list loading></fin-transaction-list>
          <fin-transaction-list .transactions=${[]}></fin-transaction-list>
          <fin-transaction-list error="No pudimos cargar tus movimientos"></fin-transaction-list>
        </div>
      `);
      const lists = [...el.parentElement.querySelectorAll('fin-transaction-list')];
      await Promise.all(lists.map((list) => list.updateComplete));
      await expectNoViolations(document.body);
    });
  }
});
