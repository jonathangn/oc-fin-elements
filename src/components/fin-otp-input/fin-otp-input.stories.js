import { html } from 'lit';
import './fin-otp-input.js';

/**
 * Message keys used by fin-otp-input.
 *
 * | Key                | es                                  | en                              |
 * | :----------------- | :---------------------------------- | :------------------------------ |
 * | `error-incomplete` | `Ingresa los {length} dígitos del código` | `Enter all {length} digits of the code` |
 * | `digit-count`      | `{count} de {length} dígitos`       | `{count} of {length} digits`    |
 * | `required`         | `Obligatorio`                       | `Required`                      |
 *
 * ## Clearing after a rejected code
 *
 * The component is controlled: when the consumer rejects a code it assigns
 * `error` and calls `clear()`, which empties the value, drops the internal
 * error and returns focus, so the person can type again without reaching for
 * the field.
 *
 * ```javascript
 * otp.addEventListener('fin-complete', async (event) => {
 *   const accepted = await verify(event.detail.value);
 *   if (!accepted) {
 *     otp.error = 'Código incorrecto';
 *     otp.clear();
 *   }
 * });
 * ```
 */
export default {
  title: 'Components/fin-otp-input',
  component: 'fin-otp-input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    value: { control: 'text' },
    length: { control: { type: 'number', min: 4, max: 8 } },
    masked: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  args: {
    label: 'Código de verificación',
    hint: 'Te enviamos un código de 6 dígitos por SMS',
    error: '',
    value: '',
    length: 6,
    masked: false,
    required: false,
    disabled: false,
    readonly: false,
  },
  parameters: {
    docs: {
      description: {
        component: [
          'One-time-code field with a single native input and visual boxes.',
          '',
          '**Events:** `fin-input`, `fin-change` and `fin-complete`, all bubbling and composed with `detail.value`.',
          '**Slots:** `label`, `hint`, `error`.',
          '**CSS parts:** `label`, `boxes`, `box`, `hint`, `error`.',
          '**Accessibility:** the field is announced once, with its label and a digit count; the boxes are `aria-hidden`.',
          '**Mobile:** `autocomplete="one-time-code"` lets the OS offer the SMS code; paste keeps only the digits.',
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
  length,
  masked,
  required,
  disabled,
  readonly,
}) => html`
  <fin-otp-input
    label=${label}
    hint=${hint || ''}
    error=${error || ''}
    value=${value}
    length=${length}
    ?masked=${masked}
    ?required=${required}
    ?disabled=${disabled}
    ?readonly=${readonly}
  ></fin-otp-input>
`;

export const Default = Template.bind({});

export const FourDigits = Template.bind({});
FourDigits.args = { length: 4, hint: 'Código de 4 dígitos' };

export const EightDigits = Template.bind({});
EightDigits.args = { length: 8, hint: 'Código de 8 dígitos' };

export const WithValue = Template.bind({});
WithValue.args = { value: '482913' };

export const RejectedCode = Template.bind({});
RejectedCode.args = { error: 'Código incorrecto', value: '123456' };

export const Masked = Template.bind({});
Masked.args = { masked: true, value: '482913', hint: 'Los dígitos quedan ocultos' };

export const Required = Template.bind({});
Required.args = { required: true, hint: '' };

export const Disabled = Template.bind({});
Disabled.args = { disabled: true, value: '482913' };

export const WithSlots = () => html`
  <fin-otp-input>
    <span slot="label">Código de tu tarjeta</span>
    <span slot="hint">Revisa el mensaje de texto</span>
  </fin-otp-input>
`;

export const English = () => html`
  <div lang="en">
    <fin-otp-input label="Verification code" hint="We sent a 6-digit code by SMS"></fin-otp-input>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem;"
  >
    ${Template({ label: 'Código', hint: 'Llega por SMS', value: '' })}
    ${Template({ label: 'Código', value: '482913' })}
    ${Template({ label: 'Código', error: 'Código incorrecto', value: '123456' })}
  </div>
`;

export const ClearAfterRejection = () => {
  const onComplete = (event) => {
    const otp = event.target;
    otp.error = 'Código incorrecto';
    otp.clear();
  };
  return html`
    <fin-otp-input
      label="Código de verificación"
      hint="Escribe o pega el código; se limpia si es rechazado"
      @fin-complete=${onComplete}
    ></fin-otp-input>
  `;
};
ClearAfterRejection.parameters = {
  docs: {
    description: {
      story:
        'Any completed code is rejected on purpose to show the recovery pattern: assign `error`, call `clear()` and the field returns focus.',
    },
  },
};
