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

## 2. Component Implementation Template (`fin-<name>.js`)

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

## 3. Storybook Story Template (`fin-<name>.stories.js`)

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

## 4. Quality Checklist ("Definition of Done")

Before merging a component:

- [ ] No TypeScript in `src/` (ES2022 modules with JSDoc annotations).
- [ ] Styling strictly consumes `--fin-*` CSS custom properties; no hardcoded hex or pixel values.
- [ ] Tag prefix is `fin-`; events use `fin-` prefix, bubble and are composed (`bubbles: true, composed: true`).
- [ ] Accessible by keyboard with visible focus ring (`--fin-focus-ring-*`).
- [ ] Forms wrap native controls or leverage `ElementInternals`.
- [ ] Tests cover happy path, keyboard interaction, WCAG 2.1 AA accessibility (via axe-core), and dark theme rendering.
