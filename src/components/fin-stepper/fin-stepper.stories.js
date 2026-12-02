import { html, render } from 'lit';
import './fin-stepper.js';

const STEPS = [
  { id: 'amount', label: 'Monto' },
  { id: 'destination', label: 'Destino' },
  { id: 'review', label: 'Revisión' },
];

/**
 * Message keys used by fin-stepper.
 *
 * | Key          | es                                    | en                                |
 * | :----------- | :------------------------------------ | :-------------------------------- |
 * | `step-of`    | `Paso {current} de {total}`           | `Step {current} of {total}`       |
 * | `completed`  | `completado`                          | `completed`                       |
 * | `current`    | `actual`                              | `current`                         |
 * | `upcoming`   | `pendiente`                           | `upcoming`                        |
 * | `nav-label`  | `Progreso del flujo`                  | `Flow progress`                   |
 */
export default {
  title: 'Components/fin-stepper',
  component: 'fin-stepper',
  tags: ['autodocs'],
  argTypes: {
    steps: {
      control: 'object',
      description: 'Steps with `id` and an already translated `label`',
    },
    current: {
      control: 'number',
      description: 'Zero-based index of the current step (clamped for display)',
    },
    label: {
      control: 'text',
      description: 'Accessible name of the navigation landmark',
    },
  },
  args: {
    steps: STEPS,
    current: 1,
    label: '',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Controlled progress indicator for a multi-step flow. The component never changes `current` itself: activating a completed step emits `fin-step-select` and the page decides whether to navigate.',
          '',
          '**Focus management between steps belongs to the page:** moving focus to the new step or its content after a navigation is the consumer’s responsibility, not the stepper’s.',
          '',
          '**States:** completed (check mark), current (highlighted number, `aria-current="step"`), upcoming (muted number). Each state is distinguishable without color.',
          '**Navigation:** completed steps are buttons operable with click, Enter and Space; current and upcoming steps are not interactive so forward skipping is impossible.',
          '**Live region:** an `aria-live="polite"` region announces “Step N of M: label” when `current` changes, and stays empty on first render.',
          '**Responsive:** with container queries, narrow containers show a compact “Step N of M” summary with a progress bar while the full list stays available to assistive technology.',
          '**Events:** `fin-step-select` with `detail.index` and `detail.id`, bubbling and composed.',
          '**CSS parts:** `list`, `step`, `indicator`, `label`, `summary`, `progress`.',
        ].join('\n'),
      },
    },
  },
};

const Template = ({ steps, current, label }) => html`
  <fin-stepper .steps=${steps} .current=${current} label=${label || ''}></fin-stepper>
`;

export const Default = Template.bind({});
Default.args = { current: 0 };

export const FirstStep = Template.bind({});
FirstStep.args = { current: 0 };

export const SecondStep = Template.bind({});
SecondStep.args = { current: 1 };

export const ThirdStep = Template.bind({});
ThirdStep.args = { current: 2 };

/**
 * Back navigation is driven by the consumer: the story listens for
 * `fin-step-select` and assigns `current` itself. The stepper never moves.
 *
 * @returns {HTMLElement} Container with the interactive stepper.
 */
export const ConsumerDrivenBackNavigation = () => {
  const container = document.createElement('div');
  const view = (current) => html`
    <fin-stepper
      .steps=${STEPS}
      .current=${current}
      @fin-step-select=${(event) => render(view(event.detail.index), container)}
    ></fin-stepper>
  `;
  render(view(2), container);
  return container;
};

export const MobileWidth = () => html`
  <div style="width: 320px; outline: 1px dashed var(--fin-color-border-subtle); padding: 1rem;">
    <fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>
  </div>
`;

export const DarkTheme = () => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px;"
  >
    <fin-stepper .steps=${STEPS} .current=${1}></fin-stepper>
  </div>
`;

export const English = () => html`
  <div lang="en">
    <fin-stepper
      .steps=${[
        { id: 'amount', label: 'Amount' },
        { id: 'destination', label: 'Destination' },
        { id: 'review', label: 'Review' },
      ]}
      .current=${1}
    ></fin-stepper>
  </div>
`;
