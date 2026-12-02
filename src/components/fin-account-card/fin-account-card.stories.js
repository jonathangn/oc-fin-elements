import { html } from 'lit';
import './fin-account-card.js';

/**
 * Message keys used by fin-account-card.
 *
 * | Key              | es                        | en                        |
 * | :--------------- | :------------------------ | :------------------------ |
 * | `show-balance`   | `Mostrar saldo`           | `Show balance`            |
 * | `hide-balance`   | `Ocultar saldo`           | `Hide balance`            |
 * | `balance-hidden` | `Saldo oculto`            | `Balance hidden`          |
 * | `balance-shown`  | `Saldo mostrado`          | `Balance shown`           |
 * | `ending-in`      | `terminada en {last4}`    | `ending in {last4}`       |
 * | `balance-label`  | `Saldo disponible`        | `Available balance`       |
 * | `credit-label`   | `Cupo disponible`         | `Available credit`        |
 * | `type-*`         | `Cuenta de ahorros`, ...  | `Savings account`, ...    |
 *
 * ## Exclusive selection
 *
 * The card is controlled: it emits `fin-selected-change` and does not manage
 * sibling cards. The page keeps a single selection:
 *
 * ```javascript
 * page.addEventListener('fin-selected-change', (event) => {
 *   const chosen = event.target;
 *   page.querySelectorAll('fin-account-card').forEach((card) => {
 *     card.selected = card === chosen && event.detail.selected;
 *   });
 * });
 * ```
 */
export default {
  title: 'Components/fin-account-card',
  component: 'fin-account-card',
  tags: ['autodocs'],
  argTypes: {
    name: { control: 'text' },
    type: {
      control: 'select',
      options: ['savings', 'checking', 'credit-card', 'other'],
    },
    number: { control: 'text' },
    balance: { control: 'text', description: 'Decimal string, may be negative' },
    currency: { control: 'text' },
    locale: { control: 'text' },
    balanceVisible: { control: 'boolean', name: 'balance-visible' },
    revealTimeout: { control: 'number', name: 'reveal-timeout' },
    selectable: { control: 'boolean' },
    selected: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  args: {
    name: 'Cuenta de ahorros',
    type: 'savings',
    number: '1234567890124821',
    balance: '2350000',
    currency: 'COP',
    locale: 'es-CO',
    balanceVisible: false,
    revealTimeout: 30000,
    selectable: false,
    selected: false,
    loading: false,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Account card that protects sensitive data by default.',
          '',
          '**Masking:** only the masked number and the hidden balance are written to the DOM.',
          '**Events:** `fin-visibility-change` and `fin-selected-change`.',
          '**Auto re-mask:** after `reveal-timeout` (default 30 s, 0 disables) and when the tab is hidden.',
          '**Slots:** `actions`, `icon`.',
          '**CSS parts:** `card`, `name`, `type`, `number`, `balance`, `toggle`, `select`.',
        ].join('\n'),
      },
    },
  },
};

const Template = (args) => html`
  <fin-account-card
    name=${args.name}
    type=${args.type}
    number=${args.number}
    balance=${args.balance}
    currency=${args.currency}
    locale=${args.locale}
    reveal-timeout=${args.revealTimeout}
    ?balance-visible=${args.balanceVisible}
    ?selectable=${args.selectable}
    ?selected=${args.selected}
    ?loading=${args.loading}
  ></fin-account-card>
`;

export const Default = Template.bind({});

export const BalanceVisible = Template.bind({});
BalanceVisible.args = { balanceVisible: true };

export const NegativeBalance = Template.bind({});
NegativeBalance.args = {
  balanceVisible: true,
  balance: '-150000',
  name: 'Cuenta corriente',
  type: 'checking',
};

export const CreditCard = Template.bind({});
CreditCard.args = {
  type: 'credit-card',
  name: 'Tarjeta de crédito',
  balance: '5000000',
  balanceVisible: true,
};

export const Selectable = Template.bind({});
Selectable.args = { selectable: true, selected: true };

export const Loading = Template.bind({});
Loading.args = { loading: true };

export const AccountTypes = () => html`
  <div style="display: grid; gap: 1rem; max-width: 26rem;">
    <fin-account-card
      name="Ahorros"
      type="savings"
      number="1234567890124821"
      balance="2350000"
    ></fin-account-card>
    <fin-account-card
      name="Corriente"
      type="checking"
      number="9988776655443322"
      balance="480000"
    ></fin-account-card>
    <fin-account-card
      name="Tarjeta"
      type="credit-card"
      number="4000123456789010"
      balance="5000000"
    ></fin-account-card>
  </div>
`;

export const ExclusiveSelection = () => {
  const onSelect = (event) => {
    const group = event.currentTarget;
    const chosen = event.target;
    group.querySelectorAll('fin-account-card').forEach((card) => {
      card.selected = card === chosen && event.detail.selected;
    });
  };
  return html`
    <div style="display: grid; gap: 1rem; max-width: 26rem;" @fin-selected-change=${onSelect}>
      <fin-account-card
        name="Ahorros"
        type="savings"
        number="1234567890124821"
        balance="2350000"
        selectable
      ></fin-account-card>
      <fin-account-card
        name="Corriente"
        type="checking"
        number="9988776655443322"
        balance="480000"
        selectable
      ></fin-account-card>
    </div>
  `;
};

export const English = () => html`
  <div lang="en" style="max-width: 26rem;">
    <fin-account-card
      name="Savings account"
      type="savings"
      number="1234567890124821"
      balance="2350000"
      currency="USD"
      locale="en-US"
    ></fin-account-card>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem; max-width: 26rem;"
  >
    <fin-account-card
      name="Ahorros"
      type="savings"
      number="1234567890124821"
      balance="2350000"
    ></fin-account-card>
    <fin-account-card
      name="Ahorros"
      type="savings"
      number="1234567890124821"
      balance="2350000"
      balance-visible
      selected
      selectable
    ></fin-account-card>
  </div>
`;
