# Component Creation Guide & Story Template

Standard convention for authoring components in **fin-elements**.
All components must follow this structure, API convention, testing discipline, and Storybook documentation.

---

## 1. File Structure

Each component lives in its own directory under `src/components/fin-<name>/`:

```
src/components/fin-<name>/
├── fin-<name>.js        # Component implementation (ES2022 + JSDoc)
├── fin-<name>.test.js   # Unit & accessibility tests
└── fin-<name>.stories.js # Storybook stories & documentation
```

---

## 2. Form field base (`FinFieldMixin`)

Any control that participates in a form extends `FinFieldMixin`. It provides the
label, hint, error region, unique ids, ARIA wiring and `ElementInternals`
participation, so a component only renders its own control.

```javascript
import { LitElement, css, html } from 'lit';
import { FinFieldMixin, fieldStyles } from '../../core/field/fin-field-mixin.js';

class FinThing extends FinFieldMixin(LitElement) {
  static styles = [
    fieldStyles,
    css`
      .control {
        border: var(--fin-border-width-sm) solid var(--fin-color-border);
        border-radius: var(--fin-border-radius-md);
        padding: var(--fin-spacing-sm);
        background-color: var(--fin-color-surface);
        color: var(--fin-color-text);
        font: inherit;
      }
    `,
  ];

  // `ids.control` must be the id of the internal native control: the label
  // points at it, and the mixin applies aria-required, aria-invalid,
  // aria-describedby, aria-disabled and aria-readonly to `controlElement`.
  renderControl(ids) {
    return html`
      <input
        id=${ids.control}
        class="control"
        part="input"
        .value=${this.value ?? ''}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${this.handleInput}
        @blur=${this.handleBlur}
      />
    `;
  }

  handleInput(event) {
    this.value = event.target.value;
    this.setFormValue(this.value);
    this.emitInput(this.value);
  }

  handleBlur() {
    this.markTouched();
    this.emitChange(this.value ?? '');
  }
}
```

### What the mixin gives you

| Member                                   | Purpose                                                                     |
| :--------------------------------------- | :-------------------------------------------------------------------------- |
| `renderField(control)`                   | Label, control and feedback region; `render()` already calls it.            |
| `renderControl(ids)`                     | **You implement this.** Return the native control with `id=${ids.control}`. |
| `fieldIds`                               | Unique `control`, `label`, `hint`, `error` and `describedby` ids.           |
| `controlAria`                            | Attribute map applied automatically after each render.                      |
| `setFormValue(value, flags)`             | Submits the value and reports validity through `ElementInternals`.          |
| `checkValidity()` / `reportValidity()`   | Delegate to `ElementInternals`.                                             |
| `formResetCallback()`                    | Restores the initial value and clears the own error state.                  |
| `markTouched()` / `touched`              | Gate own validation messages until interaction happened.                    |
| `emitInput(value)` / `emitChange(value)` | Emit `fin-input` / `fin-change`, bubbling and composed.                     |

### Rules

- Never re-implement the label, hint or error markup: use `renderField()`.
- `error` always wins over `hint`, and an error assigned by the consumer takes
  priority over the component's own validation message.
- The live region (`.field-live`) is always in the DOM and only its content
  changes, so assistive technologies announce updates.
- Use `fieldStyles` for the field chrome and add only the control's own styles.

---

## 3. Component Implementation Template (`fin-<name>.js`)

```javascript
import { LitElement, html, css } from 'lit';

/**
 * @summary Short description of the component.
 *
 * @tag fin-<name>
 *
 * @property {string} variant - Visual variant ('primary' | 'secondary'). Default: 'primary'.
 * @property {boolean} disabled - Whether the component is disabled. Default: false.
 *
 * @attribute {string} variant - Reflects variant property.
 * @attribute {boolean} disabled - Reflects disabled property.
 *
 * @event {CustomEvent} fin-change - Dispatched when value changes. Bubbles: true, composed: true.
 *
 * @slot - Default slot for main content.
 * @slot prefix - Optional prefix content (e.g. icon).
 *
 * @csspart container - Main outer wrapper element.
 * @csspart control - Interactive inner control.
 */
export class FinComponentName extends LitElement {
  static properties = {
    variant: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host {
      display: inline-block;
      box-sizing: border-box;
      font-family: var(--fin-font-family, system-ui, sans-serif);
      color: var(--fin-color-text);
    }

    :host([disabled]) {
      pointer-events: none;
      opacity: 0.6;
    }

    .control {
      background-color: var(--fin-color-surface);
      border: var(--fin-border-width-sm) solid var(--fin-color-border);
      border-radius: var(--fin-border-radius-md);
      padding: var(--fin-spacing-sm) var(--fin-spacing-md);
    }

    .control:focus-visible {
      outline: var(--fin-focus-ring-width) var(--fin-focus-ring-style) var(--fin-focus-ring-color);
      outline-offset: var(--fin-focus-ring-offset);
    }
  `;

  constructor() {
    super();
    this.variant = 'primary';
    this.disabled = false;
  }

  render() {
    return html`
      <div part="container" class="container">
        <slot name="prefix"></slot>
        <div part="control" class="control">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

if (!customElements.get('fin-<name>')) {
  customElements.define('fin-<name>', FinComponentName);
}
```

---

## 4. Storybook Story Template (`fin-<name>.stories.js`)

Every story file MUST document the full public API in its `argTypes` and MDX/docs blocks. The
tables below are the required minimum; the JSDoc annotations in `fin-<name>.js` are the source of
truth that `custom-elements.json` reads to populate the API table automatically.

### Required documentation sections

| Section       | What to document                                                                 |
| :------------ | :------------------------------------------------------------------------------- |
| Properties    | Every reactive property with its type, default and reflected attribute.          |
| Attributes    | Attribute name mapped to each reflected property.                                |
| Events        | Every `fin-*` event with detail shape, `bubbles: true` and `composed: true`.     |
| Slots         | Every named slot plus the default slot, and what content each accepts.           |
| CSS parts     | Every `part="..."` exposed for external styling.                                 |
| i18n keys     | Message keys rendered by the component, with their `es` and `en` defaults.       |
| Hint / error  | Variants for the `hint` and `error` states, including `aria-describedby` wiring. |
| Dark theme    | Rendering under `[data-fin-theme="dark"]`, confirming tokens resolve correctly.  |
| Accessibility | Roles, ARIA attributes, keyboard interactions and focus management notes.        |

### Storybook story template

Stories must showcase:

1. Default state
2. Variations (e.g. variants, sizes)
3. Hint and Error feedback states (for form fields)
4. Disabled state
5. Dark theme compatibility (`[data-fin-theme="dark"]`)
6. Internationalization (`es` and `en`)
7. Accessibility notes and ARIA wiring

```javascript
import { html } from 'lit';
import './fin-<name>.js';

export default {
  title: 'Components/fin-<name>',
  component: 'fin-<name>',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
      description: 'Visual style variant',
    },
    disabled: {
      control: 'boolean',
      description: 'Disabled interactive state',
    },
  },
  args: {
    variant: 'primary',
    disabled: false,
  },
};

const Template = (args) => html`
  <fin-<name>
    .variant=${args.variant}
    ?disabled=${args.disabled}
  >
    Content
  </fin-<name>>
`;

export const Default = Template.bind({});

export const Disabled = Template.bind({});
Disabled.args = {
  disabled: true,
};

export const DarkTheme = (args) => html`
  <div
    data-fin-theme="dark"
    style="background: var(--fin-color-surface); padding: 1.5rem; border-radius: 8px;"
  >
    ${Template(args)}
  </div>
`;

export const WithHint = (args) => html`
  <fin-<name> hint="Ingresa el monto en pesos colombianos"></fin-<name>
`;

export const WithError = (args) => html`
  <fin-<name> error="El monto supera el saldo disponible" invalid></fin-<name>
`;
```

### i18n message keys

Components never hardcode user-facing strings. Each renders from a default message map that the
consumer can override through the `messages` property, with the language taken from
`<html lang>`. Document the keys a component uses directly above its story:

```javascript
/**
 * Message keys used by fin-<name>.
 *
 * | Key                  | es                                  | en                          |
 * | :------------------- | :---------------------------------- | :-------------------------- |
 * | `<name>.label`       | `Etiqueta`                          | `Label`                     |
 * | `<name>.hint`        | `Texto de ayuda`                    | `Helper text`               |
 * | `<name>.error`       | `Valor inválido`                    | `Invalid value`             |
 */
```

---

## 5. Quality Checklist ("Definition of Done")

Before merging a component:

- [ ] No TypeScript in `src/` (ES2022 modules with JSDoc annotations).
- [ ] Styling strictly consumes `--fin-*` CSS custom properties; no hardcoded hex or pixel values.
- [ ] Tag prefix is `fin-`; events use `fin-` prefix, bubble and are composed (`bubbles: true, composed: true`).
- [ ] Accessible by keyboard with visible focus ring (`--fin-focus-ring-*`).
- [ ] Forms wrap native controls or leverage `ElementInternals`.
- [ ] Tests cover happy path, keyboard interaction, WCAG 2.1 AA accessibility (via axe-core), and dark theme rendering.
