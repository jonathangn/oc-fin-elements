import { html } from 'lit';
import './fin-input.js';

/**
 * Message keys used by fin-input.
 *
 * | Key             | es                    | en                  |
 * | :-------------- | :-------------------- | :------------------ |
 * | `show-password` | `Mostrar contraseña`  | `Show password`     |
 * | `hide-password` | `Ocultar contraseña`  | `Hide password`     |
 * | `pattern`       | `El formato no es válido` | `The format is not valid` |
 * | `required`      | `Obligatorio`         | `Required`          |
 *
 * ## Extending fin-input
 *
 * Override `formatValue(raw)` and `parseValue(displayed)` to show a formatted
 * value while `value` keeps the raw one. `fin-amount-input` uses exactly this:
 *
 * ```javascript
 * class FinAmountInput extends FinInput {
 *   formatValue(raw) {
 *     return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
 *   }
 *   parseValue(displayed) {
 *     return displayed.replace(/\D/g, '');
 *   }
 * }
 * customElements.define('fin-amount-input', FinAmountInput);
 * ```
 */
export default {
  title: 'Components/fin-input',
  component: 'fin-input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    value: { control: 'text' },
    type: {
      control: 'select',
      options: ['text', 'email', 'tel', 'password', 'search'],
    },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    maxlength: { control: 'number' },
    placeholder: { control: 'text' },
  },
  args: {
    label: 'Correo electrónico',
    hint: 'Usa tu correo personal',
    error: '',
    value: '',
    type: 'text',
    required: false,
    disabled: false,
    readonly: false,
    placeholder: 'nombre@dominio.com',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Accessible text field and base for financial inputs.',
          '',
          '**Events:** `fin-input` and `fin-change`, both bubbling and composed with `detail.value`.',
          '**Slots:** `label`, `hint`, `error`, `prefix`, `suffix`.',
          '**CSS parts:** `label`, `field`, `input`, `hint`, `error`, `toggle`.',
          '**Validation:** native `required`, `pattern` and `maxlength`; own messages appear after blur and a consumer `error` always wins.',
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
  type,
  required,
  disabled,
  readonly,
  placeholder,
}) => html`
  <fin-input
    label=${label}
    hint=${hint || ''}
    error=${error || ''}
    value=${value}
    type=${type}
    placeholder=${placeholder}
    ?required=${required}
    ?disabled=${disabled}
    ?readonly=${readonly}
  ></fin-input>
`;

export const Default = Template.bind({});

export const WithHint = Template.bind({});
WithHint.args = { hint: 'Solo usamos tu correo para avisos de seguridad' };

export const WithError = Template.bind({});
WithError.args = { error: 'El correo no tiene un formato válido', value: 'ana@' };

export const Required = Template.bind({});
Required.args = { required: true, hint: '' };

export const Password = Template.bind({});
Password.args = {
  label: 'Contraseña',
  type: 'password',
  hint: 'Mínimo 8 caracteres',
  placeholder: '',
};

export const PrefixSuffix = () => html`
  <fin-input label="Teléfono" inputmode="tel" autocomplete="tel">
    <span slot="prefix" aria-hidden="true">+57</span>
  </fin-input>
`;

export const Disabled = Template.bind({});
Disabled.args = { disabled: true, value: 'ana@dominio.com' };

export const Readonly = Template.bind({});
Readonly.args = { readonly: true, value: 'ana@dominio.com' };

export const English = () => html`
  <div lang="en">
    <fin-input label="Password" type="password" hint="At least 8 characters"></fin-input>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem;"
  >
    ${Template({ label: 'Correo', hint: 'Ayuda', value: 'ana@dominio.com' })}
    ${Template({ label: 'Código', error: 'Código no válido', value: '12' })}
  </div>
`;
