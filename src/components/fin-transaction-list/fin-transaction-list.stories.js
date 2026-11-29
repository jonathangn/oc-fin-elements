import { html } from 'lit';
import './fin-transaction-list.js';

/**
 * Message keys used by fin-transaction-list.
 *
 * | Key               | es                                              | en                                               |
 * | :---------------- | :---------------------------------------------- | :----------------------------------------------- |
 * | `loading`         | `Cargando movimientos`                          | `Loading transactions`                           |
 * | `empty`           | `Aún no tienes movimientos`                     | `You don't have any transactions yet`            |
 * | `retry`           | `Reintentar`                                    | `Retry`                                          |
 * | `status-pending`  | `Pendiente`                                     | `Pending`                                        |
 * | `status-failed`   | `Fallido`                                       | `Failed`                                         |
 * | `type-income`     | `ingreso`                                       | `income`                                         |
 * | `type-expense`    | `egreso`                                        | `expense`                                        |
 * | `row-label`       | `{description} ({type}), {amount}, {date}`      | `{description} ({type}), {amount}, {date}`                 |
 */

/**
 * Returns a `YYYY-MM-DD` key for a day offset from today.
 *
 * @param {number} offset Days from today; negative means the past.
 * @returns {string}
 */
function day(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

const TRANSACTIONS = [
  {
    id: 'tx-1',
    description: 'Supermercado Éxito',
    amount: '-85000',
    date: day(0),
    status: 'completed',
  },
  { id: 'tx-2', description: 'Nómina marzo', amount: '3200000', date: day(0) },
  {
    id: 'tx-3',
    description: 'Transferencia a Ana',
    amount: '-120000',
    date: day(0),
    status: 'pending',
  },
  { id: 'tx-4', description: 'Café de la esquina', amount: '-9500', date: day(-1) },
  {
    id: 'tx-5',
    description: 'Pago tarjeta',
    amount: '-450000',
    date: day(-1),
    status: 'failed',
  },
  { id: 'tx-6', description: 'Devolución tienda', amount: '45000', date: day(-4) },
];

/**
 * Builds a long list of movements spread over several days.
 *
 * @param {number} count
 * @returns {{id: string, description: string, amount: string, date: string}[]}
 */
function many(count) {
  return Array.from({ length: count }, (_, index) => {
    const income = index % 3 === 0;
    return {
      id: `tx-bulk-${index}`,
      description: income ? `Ingreso ${index + 1}` : `Compra ${index + 1}`,
      amount: income ? String(50000 + index * 1000) : `-${20000 + index * 500}`,
      date: day(-Math.floor(index / 10)),
    };
  });
}

export default {
  title: 'Components/fin-transaction-list',
  component: 'fin-transaction-list',
  tags: ['autodocs'],
  argTypes: {
    transactions: { control: 'object', description: 'Movements in display order' },
    currency: { control: 'text' },
    locale: { control: 'text' },
    timeZone: { control: 'text', name: 'time-zone' },
    loading: { control: 'boolean' },
    error: { control: 'text' },
    selectable: { control: 'boolean' },
    skeletonCount: { control: 'number', name: 'skeleton-count' },
  },
  args: {
    transactions: TRANSACTIONS,
    currency: 'COP',
    locale: 'es-CO',
    timeZone: 'America/Bogota',
    loading: false,
    error: '',
    selectable: false,
    skeletonCount: 5,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'List of banking movements grouped by day, with loading, empty and error states.',
          '',
          '**Grouping:** consecutive movements of the same day share a section. The received order is',
          'kept and a day change opens a new group. Headings use `Hoy`, `Ayer` or the long date.',
          '',
          '**Signed amounts:** every row shows `+`/`−` plus a direction icon and a visually hidden',
          'income/expense word, so the meaning never depends on color alone.',
          '',
          '**Exclusive states:** `loading` > `error` > empty > list.',
          '',
          '**Limit:** renders up to 200 movements without virtualization. For larger collections,',
          'paginate or window the data in the page; the component keeps a documented cap of 200 rows.',
          '',
          '**Events:** `fin-transaction-select` (`detail.transaction`) and `fin-retry`, bubbling and composed.',
          '**Slots:** `empty`, `error`.',
          '**CSS parts:** `list`, `group`, `group-heading`, `item`, `description`, `amount`, `date`, `status`.',
        ].join('\n'),
      },
    },
  },
};

const Template = (args) => html`
  <fin-transaction-list
    .transactions=${args.transactions}
    currency=${args.currency}
    locale=${args.locale}
    time-zone=${args.timeZone}
    .skeletonCount=${args.skeletonCount}
    ?loading=${args.loading}
    error=${args.error}
    ?selectable=${args.selectable}
  ></fin-transaction-list>
`;

export const Default = Template.bind({});

export const Loading = Template.bind({});
Loading.args = { loading: true };

export const Empty = Template.bind({});
Empty.args = { transactions: [] };

export const CustomEmpty = () => html`
  <fin-transaction-list .transactions=${[]}>
    <p slot="empty" style="margin: 0;">No hay movimientos este mes.</p>
  </fin-transaction-list>
`;

export const ErrorState = Template.bind({});
ErrorState.args = { error: 'No pudimos cargar tus movimientos' };

export const Selectable = () => html`
  <div
    style="display: grid; gap: 0.5rem;"
    @fin-transaction-select=${(event) => {
      const output = event.currentTarget.querySelector('output');
      output.textContent = `Seleccionado: ${event.detail.transaction.description}`;
    }}
  >
    <fin-transaction-list
      .transactions=${TRANSACTIONS}
      currency="COP"
      locale="es-CO"
      selectable
    ></fin-transaction-list>
    <output></output>
  </div>
`;

export const LongList = Template.bind({});
LongList.args = { transactions: many(200) };
LongList.parameters = {
  docs: {
    description: {
      story:
        '200 movements without virtualization; this is the documented render limit. ' +
        'Beyond it, paginate or window the data before passing it to the component.',
    },
  },
};

export const DarkTheme = () => html`
  <div data-fin-theme="dark" style="background: var(--fin-color-surface); padding: 1.5rem;">
    ${Template({ ...Default.args, currency: 'COP', locale: 'es-CO' })}
  </div>
`;

export const English = () => html`
  <div lang="en" style="max-width: 32rem;">
    <fin-transaction-list
      .transactions=${[
        { id: 'en-1', description: 'Grocery store', amount: '-85000', date: day(0) },
        { id: 'en-2', description: 'Salary', amount: '3200000', date: day(0) },
        {
          id: 'en-3',
          description: 'Card payment',
          amount: '-450000',
          date: day(-1),
          status: 'pending',
        },
      ]}
      currency="USD"
      locale="en-US"
      time-zone="America/Bogota"
    ></fin-transaction-list>
  </div>
`;
