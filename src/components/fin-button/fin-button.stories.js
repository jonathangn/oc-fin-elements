import { html } from 'lit';
import './fin-button.js';

/**
 * Message keys used by fin-button.
 *
 * | Key        | es        | en      |
 * | :--------- | :-------- | :------ |
 * | `loading`  | `Cargando` | `Loading` |
 */
export default {
  title: 'Components/fin-button',
  component: 'fin-button',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger'],
      description: 'Visual variant',
      table: { defaultValue: { summary: 'primary' } },
    },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
      description: 'Native button type',
      table: { defaultValue: { summary: 'button' } },
    },
    disabled: { control: 'boolean', description: 'Disabled state' },
    loading: { control: 'boolean', description: 'Loading state' },
    label: { control: 'text', description: 'Button label (default slot)' },
  },
  args: {
    variant: 'primary',
    type: 'button',
    disabled: false,
    loading: false,
    label: 'Transferir',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Accessible, themeable button.',
          '',
          '**Events:** `click` (native, composed) is emitted from the host.',
          '**Slots:** default label, `prefix`, `suffix`.',
          '**CSS parts:** `button`, `label`, `spinner`.',
          '**Keyboard:** Enter and Space activate the internal `<button>`; focus ring uses `--fin-focus-ring-*`.',
          '**Forms:** `type="submit"` and `type="reset"` reach the ancestor form with `requestSubmit()` / `reset()`.',
        ].join('\n'),
      },
    },
  },
};

const Template = ({ variant, type, disabled, loading, label }) => html`
  <fin-button variant=${variant} type=${type} ?disabled=${disabled} ?loading=${loading}>
    ${label}
  </fin-button>
`;

export const Primary = Template.bind({});

export const Secondary = Template.bind({});
Secondary.args = { variant: 'secondary' };

export const Ghost = Template.bind({});
Ghost.args = { variant: 'ghost' };

export const Danger = Template.bind({});
Danger.args = { variant: 'danger', label: 'Eliminar' };

export const Loading = Template.bind({});
Loading.args = { loading: true };

export const Disabled = Template.bind({});
Disabled.args = { disabled: true };

export const WithIcons = () => html`
  <fin-button>
    <span slot="prefix" aria-hidden="true">→</span>
    Continuar
  </fin-button>
`;

export const Variants = () => html`
  <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
    <fin-button>Primary</fin-button>
    <fin-button variant="secondary">Secondary</fin-button>
    <fin-button variant="ghost">Ghost</fin-button>
    <fin-button variant="danger">Danger</fin-button>
  </div>
`;

export const States = () => html`
  <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
    <fin-button>Default</fin-button>
    <fin-button loading>Loading</fin-button>
    <fin-button disabled>Disabled</fin-button>
  </div>
`;

export const English = () => html`
  <div lang="en" style="display: flex; gap: 1rem; align-items: center;">
    <fin-button>Send</fin-button>
    <fin-button loading>Send</fin-button>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px;"
  >
    ${Variants()}
  </div>
`;
DarkTheme.parameters = {
  docs: { description: { story: 'Variants under `[data-fin-theme="dark"]`.' } },
};
