import { html } from 'lit';
import './fin-amount-input.js';

/**
 * Message keys used by fin-amount-input.
 *
 * | Key                | es                                  | en                                    |
 * | :----------------- | :---------------------------------- | :------------------------------------ |
 * | `error-required`   | `Ingresa un monto`                  | `Enter an amount`                     |
 * | `error-positive`   | `El monto debe ser mayor que cero`  | `The amount must be greater than zero` |
 * | `error-min`        | `El monto mínimo es {min}`          | `The minimum amount is {min}`         |
 * | `error-max`        | `El monto máximo es {max}`          | `The maximum amount is {max}`         |
 * | `invalid`          | `El monto no es válido`             | `The amount is not valid`             |
 * | `required`         | `Obligatorio`                       | `Required`                            |
 */
export default {
  title: 'Components/fin-amount-input',
  component: 'fin-amount-input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    value: { control: 'text', description: 'Decimal string without formatting' },
    currency: { control: 'text', description: 'ISO currency code, e.g. COP or USD' },
    locale: { control: 'text', description: 'Formatting locale, e.g. es-CO' },
    min: { control: 'text' },
    max: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Monto a transferir',
    hint: 'Máximo 500.000 por operación',
    error: '',
    value: '',
    currency: 'COP',
    locale: 'es-CO',
    min: '',
    max: '',
    required: false,
    disabled: false,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Money field that formats while typing and keeps an unformatted decimal value.',
          '',
          '**Formatting:** derived from `Intl` for the locale and currency; `value` stays unformatted.',
          '**Events:** `fin-input` and `fin-change` with `detail.value` and `detail.numericValue`.',
          '**Validation:** required, greater than zero, `min` and `max`, with the limits formatted in the message.',
          '**Slots:** `label`, `hint`, `error`.',
          '**CSS parts:** `label`, `field`, `input`, `hint`, `error`, `currency`.',
        ].join('\n'),
      },
    },
  },
};

const Template = ({
  label,
  hint,
  error,
  value,
  currency,
  locale,
  min,
  max,
  required,
  disabled,
}) => html`
  <fin-amount-input
    label=${label}
    hint=${hint || ''}
    error=${error || ''}
    value=${value}
    currency=${currency}
    locale=${locale}
    min=${min || ''}
    max=${max || ''}
    ?required=${required}
    ?disabled=${disabled}
  ></fin-amount-input>
`;

export const Default = Template.bind({});

export const WithValue = Template.bind({});
WithValue.args = { value: '1250000' };

export const WithHint = Template.bind({});
WithHint.args = { hint: 'El dinero llega en menos de 1 minuto' };

export const WithMinMax = Template.bind({});
WithMinMax.args = { min: '10000', max: '500000', value: '600000' };

export const WithError = Template.bind({});
WithError.args = { error: 'El monto supera tu saldo disponible', value: '900000' };

export const Required = Template.bind({});
Required.args = { required: true, hint: '' };

export const Disabled = Template.bind({});
Disabled.args = { disabled: true, value: '250000' };

export const Usd = () => html`
  <fin-amount-input
    label="Amount to send"
    currency="USD"
    locale="en-US"
    hint="Maximum $5,000.00 per transfer"
    value="1250.5"
  ></fin-amount-input>
`;

export const Currencies = () => html`
  <div style="display: grid; gap: 1rem; max-width: 24rem;">
    <fin-amount-input label="COP" currency="COP" locale="es-CO" value="1250000"></fin-amount-input>
    <fin-amount-input label="USD" currency="USD" locale="en-US" value="1250.5"></fin-amount-input>
  </div>
`;

export const English = () => html`
  <div lang="en" style="max-width: 24rem;">
    <fin-amount-input
      label="Amount"
      currency="USD"
      locale="en-US"
      max="500"
      value="600"
      hint="Use a period for decimals"
    ></fin-amount-input>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem; max-width: 24rem;"
  >
    ${Template({ label: 'Monto', hint: 'Máximo 500.000', value: '250000' })}
    ${Template({ label: 'Monto', error: 'Monto inválido', value: '0' })}
  </div>
`;
