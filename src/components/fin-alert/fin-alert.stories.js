import { html } from 'lit';
import './fin-alert.js';

/**
 * Message keys used by fin-alert.
 *
 * | Key       | es            | en            |
 * | :-------- | :------------ | :------------ |
 * | `info`    | `Información` | `Information` |
 * | `success` | `Éxito`       | `Success`     |
 * | `warning` | `Advertencia` | `Warning`     |
 * | `error`   | `Error`       | `Error`       |
 * | `dismiss` | `Descartar`   | `Dismiss`     |
 */
export default {
  title: 'Components/fin-alert',
  component: 'fin-alert',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Severity, which also selects the ARIA role',
    },
    heading: { control: 'text' },
    dismissible: { control: 'boolean' },
    content: { control: 'text', description: 'Alert content (default slot)' },
  },
  args: {
    variant: 'info',
    heading: '',
    dismissible: false,
    content: 'Tu transferencia fue programada para mañana.',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Inline message that does not rely on color alone.',
          '',
          '**Roles:** `role="alert"` for error and warning, `role="status"` for info and success.',
          '**Icons:** a distinct inline SVG per variant, plus a translated visually hidden type.',
          '**Events:** `fin-dismiss` when the dismiss button is activated.',
          '**Slots:** default content, `icon` to replace the icon.',
          '**CSS parts:** `container`, `icon`, `heading`, `dismiss`.',
        ].join('\n'),
      },
    },
  },
};

const Template = ({ variant, heading, dismissible, content }) => html`
  <fin-alert variant=${variant} heading=${heading || ''} ?dismissible=${dismissible}>
    ${content}
  </fin-alert>
`;

export const Info = Template.bind({});

export const Success = Template.bind({});
Success.args = { variant: 'success', content: 'Tu pago se completó correctamente.' };

export const Warning = Template.bind({});
Warning.args = { variant: 'warning', content: 'Tu sesión expira en 2 minutos.' };

export const Error = Template.bind({});
Error.args = { variant: 'error', content: 'No pudimos procesar tu transferencia.' };

export const WithHeading = Template.bind({});
WithHeading.args = {
  variant: 'warning',
  heading: 'Verifica el monto',
  content: 'El monto supera tu saldo disponible.',
};

export const Dismissible = Template.bind({});
Dismissible.args = { variant: 'info', dismissible: true };

export const AllVariants = () => html`
  <div style="display: grid; gap: 1rem;">
    ${['info', 'success', 'warning', 'error'].map(
      (variant) => html`<fin-alert variant=${variant}>Mensaje de tipo ${variant}</fin-alert>`
    )}
  </div>
`;

export const English = () => html`
  <div lang="en" style="display: grid; gap: 1rem;">
    <fin-alert variant="success" dismissible>Your payment is complete.</fin-alert>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px; display: grid; gap: 1rem;"
  >
    ${['info', 'success', 'warning', 'error'].map(
      (variant) => html`<fin-alert variant=${variant}>Mensaje de tipo ${variant}</fin-alert>`
    )}
  </div>
`;
