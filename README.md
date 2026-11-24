# fin-elements

[![CI](https://github.com/open-cells/fin-elements/actions/workflows/ci.yml/badge.svg)](https://github.com/open-cells/fin-elements/actions/workflows/ci.yml)

Open source Web Components library (Lit 3) for banking and fintech user interfaces.

`fin-elements` provides accessible, themeable, zero-framework-dependency Web Components designed to be used in any modern web application, including static HTML pages and Open Cells applications (such as the sibling `cells-wallet` project).

---

## Features

- **Standard Web Components**: Built with Lit 3, standard Custom Elements (`fin-*`), Shadow DOM, and composed/bubbling custom events.
- **Pure JavaScript ES2022**: Clean, modular code with full JSDoc type annotations; no TypeScript build steps in runtime source.
- **Design Tokens with Sass**: Two-tier token architecture (primitives and semantics) compiled into CSS custom properties (`--fin-*`) with light/dark theme support.
- **Accessible (WCAG 2.1 AA)**: High-contrast ratios (4.5:1 text, 3:1 borders/focus), visible focus indicators, and full keyboard navigation.
- **Interactive Storybook**: Component documentation catalog with automated accessibility audits (`addon-a11y`) and live theme/language switchers.
- **Automated Quality Pipeline**: Vitest unit testing, ESLint flat configuration, Prettier, commitlint, Husky hooks, and GitHub Actions CI/CD.

---

## Installation

Using `pnpm`:

```bash
pnpm add fin-elements
```

Or using `npm`:

```bash
npm install fin-elements
```

---

## Quick Start

### 1. Zero-Framework HTML Usage

Import the compiled stylesheet and JavaScript bundle:

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fin-UI Demo</title>
    <!-- Load tokens stylesheet -->
    <link rel="stylesheet" href="node_modules/fin-elements/dist/tokens.css" />
  </head>
  <body>
    <!-- All registered components are immediately ready -->
    <script type="module" src="node_modules/fin-elements/dist/index.js"></script>
  </body>
</html>
```

### 2. Loading Individual Components (Tree Shaking)

```javascript
import 'fin-elements/tokens.css';
import 'fin-elements/fin-button';
```

---

## Theming

`fin-elements` uses CSS custom properties `--fin-*`. Themes can be controlled dynamically:

- **Light theme (default)**: Applied to `:root` or via container attribute `data-fin-theme="light"`.
- **Dark theme**: Applied via `data-fin-theme="dark"` or automatically through system `prefers-color-scheme: dark` when no explicit attribute is present.
- **Custom Overrides**: Override any token on any parent container:

```css
.my-card {
  --fin-color-primary: #0284c7;
  --fin-border-radius-md: 12px;
}
```

---

## Components

| Component    | What it does                                                                        | Entry point               |
| :----------- | :---------------------------------------------------------------------------------- | :------------------------ |
| `fin-button` | Button with primary, secondary, ghost and danger variants, loading and form submit. | `fin-elements/fin-button` |
| `fin-input`  | Text field with label, hint, error, native validation and password toggle.          | `fin-elements/fin-input`  |
| `fin-select` | Select that wraps the native `<select>` to keep keyboard and mobile behaviour.      | `fin-elements/fin-select` |
| `fin-alert`  | Info, success, warning and error messages with severity roles and dismiss.          | `fin-elements/fin-alert`  |

```html
<fin-account-card
  name="Cuenta de ahorros"
  type="savings"
  number="1234567890124821"
  balance="2350000"
></fin-account-card>

<fin-amount-input label="Monto" name="amount" max="500000" required></fin-amount-input>

<fin-alert variant="warning">Verifica el monto antes de continuar.</fin-alert>
<fin-button type="submit">Enviar</fin-button>
```

### Events

Every component emits `fin-*` events that bubble and are composed, so they cross
shadow boundaries and reach a listener in the page:

| Event         | Emitted by  | `detail`    |
| :------------ | :---------- | :---------- |
| `fin-input`   | fields      | `{ value }` |
| `fin-change`  | fields      | `{ value }` |
| `fin-dismiss` | `fin-alert` | none        |

### Internationalization

Components ship `es` and `en` messages and resolve the language from the closest
`lang` attribute, then `<html lang>`. Override any key with the `messages`
property, or activate the optional Open Cells adapter:

```javascript
import 'fin-elements/open-cells';
```

See [docs/i18n.md](docs/i18n.md) and [docs/open-cells.md](docs/open-cells.md).

---

## Development Scripts

| Command                    | Description                                                                 |
| :------------------------- | :-------------------------------------------------------------------------- |
| `pnpm install`             | Install development dependencies                                            |
| `pnpm run build`           | Compile SCSS tokens to `dist/tokens.css` and build library bundle with Vite |
| `pnpm run build:tokens`    | Compile SCSS tokens only                                                    |
| `pnpm run build:locales`   | Generate `dist/locales/locales.json` from the component catalogs            |
| `pnpm run build:manifest`  | Generate `custom-elements.json` from JSDoc for the Storybook API tables     |
| `pnpm run test`            | Run unit and token contrast tests with Vitest                               |
| `pnpm run test:coverage`   | Run tests with V8 coverage report                                           |
| `pnpm run lint`            | Check code quality with ESLint                                              |
| `pnpm run format`          | Format files with Prettier                                                  |
| `pnpm run format:check`    | Check code formatting compliance                                            |
| `pnpm run storybook`       | Launch local Storybook documentation server on port 6006                    |
| `pnpm run build-storybook` | Build static Storybook site to `storybook-static/`                          |
| `pnpm run preview`         | Serve the built library and `examples/index.html` with Vite preview         |

### Try it without a framework

After `pnpm run build`, run `pnpm run preview` and open the printed URL. The example page at
`/examples/index.html` loads the compiled bundle with a plain `<script type="module">` and no
bundler.

### Storybook

`pnpm run storybook` renders the component catalog with a global **Theme** (light/dark) and
**Language** (es/en) switcher. Theme changes set `data-fin-theme` on the story document; language
changes set `<html lang>`. The accessibility panel runs axe rules for every story.

---

## Gitflow & Contribution Guide

We follow standard **Gitflow**:

- `main`: Production-ready releases.
- `develop`: Integration branch.
- `feature/*`: Feature development, branched from `develop` and merged back into `develop` via PR.
- `release/*`: Release candidate preparation.
- `hotfix/*`: Production fixes branched from `main`.

### Conventional Commits

Commit messages are enforced using commitlint:

- `feat: <description>`: A new feature
- `fix: <description>`: A bug fix
- `docs: <description>`: Documentation changes
- `test: <description>`: Adding or fixing tests
- `chore: <description>`: Tooling, dependency, or config updates
- `ci: <description>`: CI/CD configuration updates

---

## GitHub Pages Deployment

Storybook is deployed automatically on every push to `main` via
`.github/workflows/deploy-storybook.yml`, which lints, runs the tests and builds
the static site before publishing it.

Two repository settings are required once, and only the repository owner can do
them:

- **Settings → Pages → Source: GitHub Actions**
- Protect `main` and `develop` (branch protection or rulesets). The CI workflow
  runs on every pull request into either branch.

The workflow needs no secrets: it authenticates to Pages with the `GITHUB_TOKEN`
through the `pages` and `id-token` permissions declared in the file. Asset URLs
are relative, so the site works under the `/fin-elements/` subpath of a project
site without further configuration.
