import { html } from 'lit';
import './fin-select.js';

const ACCOUNTS = [
  { value: 'savings', label: 'Cuenta de ahorros' },
  { value: 'checking', label: 'Cuenta corriente' },
  { value: 'credit-card', label: 'Tarjeta de crédito', disabled: true },
];

/**
 * Message keys used by fin-select.
 *
 * | Key           | es                       | en                |
 * | :------------ | :----------------------- | :---------------- |
 * | `placeholder` | `Selecciona una opción`  | `Select an option` |
 * | `required`    | `Obligatorio`            | `Required`         |
 */
export default {
  title: 'Components/fin-select',
  component: 'fin-select',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    placeholder: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Tipo de cuenta',
    hint: '',
    error: '',
    placeholder: '',
    required: false,
    disabled: false,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Accessible select that wraps a native `<select>` to keep keyboard, screen reader and mobile picker behaviour.',
          '',
          '**Events:** `fin-input` and `fin-change`, bubbling and composed.',
          '**Slots:** `label`, `hint`, `error`, default slot for `<option>` / `<optgroup>`.',
          '**CSS parts:** `label`, `field`, `select`, `hint`, `error`.',
          '**Placeholder:** a disabled first option; a `required` field without a selection is invalid.',
        ].join('\n'),
      },
    },
  },
};

const Template = ({ label, hint, error, placeholder, required, disabled }) => html`
  <fin-select
    label=${label}
    hint=${hint || ''}
    error=${error || ''}
    placeholder=${placeholder || ''}
    .options=${ACCOUNTS}
    ?required=${required}
    ?disabled=${disabled}
  ></fin-select>
`;

export const Default = Template.bind({});

export const WithPlaceholder = Template.bind({});
WithPlaceholder.args = { placeholder: 'Elige una cuenta' };

export const WithHint = Template.bind({});
WithHint.args = { hint: 'Puedes cambiarla después' };

export const WithError = Template.bind({});
WithError.args = { error: 'Selecciona una cuenta para continuar' };

export const Disabled = Template.bind({});
Disabled.args = { disabled: true };

export const OptionsBySlot = () => html`
  <fin-select label="Tipo de cuenta">
    <option value="savings">Cuenta de ahorros</option>
    <option value="checking">Cuenta corriente</option>
    <optgroup label="Crédito">
      <option value="credit-card">Tarjeta de crédito</option>
    </optgroup>
  </fin-select>
`;

export const English = () => html`
  <div lang="en">
    <fin-select label="Account type" placeholder="" .options=${ACCOUNTS}></fin-select>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem;"
  >
    ${Template({ label: 'Tipo de cuenta', hint: 'Elige una' })}
    ${Template({ label: 'Tipo de cuenta', error: 'Selecciona una cuenta' })}
  </div>
`;
