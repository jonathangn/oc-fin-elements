# fin-elements

**Accessible banking Web Components, built to work anywhere — including inside a framework you don't control.**

[![CI](https://github.com/jonathangn/oc-fin-elements/actions/workflows/ci.yml/badge.svg)](https://github.com/jonathangn/oc-fin-elements/actions/workflows/ci.yml)
[![Storybook](https://img.shields.io/badge/Storybook-%E2%80%94%20deploys%20from%20main-ff4785)](#storybook-on-github-pages)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![fin-elements components in a wallet screen](docs/images/demo-light.png)

---

## The problem

Fintech front-ends keep rebuilding the same small set of screens: a money input
that formats while you type, an account card that must not leak a balance, a
transaction row that says "expense" without relying on red. Generic component
libraries either don't solve the domain (currency parsing, masked account
numbers, OTP) or they solve it only for one framework.

This library takes the constraint that matters in a bank migration: **the UI must
run in a static page, in a React app, and inside Open Cells, from the same code**.
That means standard Web Components, Shadow DOM, `fin-*` custom events that cross
the shadow boundary, and design tokens as CSS custom properties — no framework
runtime, no global store, no hidden coupling.

It is also a deliberate exercise in doing the unglamorous parts properly:
accessibility is part of "done", sensitive data never reaches the DOM, and every
behaviour in the specs is covered by a test that fails when the behaviour breaks.

## What's inside

| Component              | Why it exists                                                                                |
| :--------------------- | :------------------------------------------------------------------------------------------- |
| `fin-amount-input`     | Formats thousands while typing, keeps an unformatted decimal `value`, validates `min`/`max`. |
| `fin-account-card`     | Masks the account number to its last four digits, hides the balance, re-masks on a timer.    |
| `fin-otp-input`        | One-time code with a single native input, visual boxes, SMS autofill and paste cleanup.      |
| `fin-transaction-list` | Movements grouped by day, signed amounts, loading/empty/error states, optional selection.    |
| `fin-stepper`          | Controlled step progress that announces the current step and links back to completed ones.   |
| `fin-input`            | Text field with label, hint, error and native validation, extensible for domain fields.      |
| `fin-select`           | Accessible wrapper around the native `<select>`, so mobile keeps the system picker.          |
| `fin-button`           | Variants, loading with a stable width, and real form submit/reset.                           |
| `fin-alert`            | Severity roles, a distinct icon per variant, optional dismiss.                               |

Plus the shared pieces they are built on: `FinFieldMixin` (label, hint, error,
ARIA, form participation), `FinMessages` (i18n with `es`/`en`, overrides,
parameters and plurals), `Intl`-based money and date utilities, and design tokens
with light and dark themes.

## Install

fin-elements is not published to npm yet, so `pnpm add fin-elements` does not work.
Build it from this repository and install the packed tarball, which contains
exactly what the npm package will ship:

```bash
git clone https://github.com/jonathangn/oc-fin-elements.git
cd oc-fin-elements
pnpm install
pnpm run build
pnpm pack            # writes fin-elements-<version>.tgz
```

Then, in your project:

```bash
pnpm add ../oc-fin-elements/fin-elements-0.1.0.tgz
```

`npm install ../oc-fin-elements/fin-elements-0.1.0.tgz` works the same way. To
follow the library while you change it, link the folder instead
(`pnpm add link:../oc-fin-elements`) and rebuild after each change; this is how
[cells-wallet](https://github.com/jonathangn/oc-cells-wallet) consumes it. The
import paths below are the same either way.

`lit` is the only runtime dependency. `@open-cells/localize` is an optional peer
dependency, needed only if you activate the Open Cells adapter.

## Usage

### Plain HTML, no bundler

The library build keeps `lit` as an external dependency, so `dist/index.js` is for
bundlers. For a page with no build step, use `dist/bundle.js`, which ships Lit
inside and is the only file a `<script>` tag needs:

```html
<!doctype html>
<html lang="es">
  <head>
    <link rel="stylesheet" href="./node_modules/fin-elements/dist/tokens.css" />
  </head>
  <body>
    <fin-account-card
      name="Cuenta de ahorros"
      type="savings"
      number="1234567890124821"
      balance="2350000"
    ></fin-account-card>

    <fin-amount-input label="Monto" name="amount" max="500000" required></fin-amount-input>

    <fin-button type="submit">Transferir</fin-button>

    <script type="module" src="./node_modules/fin-elements/dist/bundle.js"></script>
  </body>
</html>
```

### With a bundler, importing only what you use

```javascript
import 'fin-elements/tokens.css';
import 'fin-elements/fin-amount-input';
```

Every component has its own entry point and registers itself on import.

### Reading values

Events bubble and are composed, so a listener in the page sees them even though
the controls live in shadow roots:

```javascript
const amount = document.querySelector('fin-amount-input');

amount.addEventListener('fin-input', (event) => {
  event.detail.value; // "1250000"  (no formatting)
  event.detail.numericValue; // 1250000
});

amount.addEventListener('fin-change', (event) => {
  // confirmed on blur
});
```

Forms work as you would expect: fields participate through `ElementInternals`, so
`FormData` and `form.reset()` behave normally.

### Theming

Override any token on any ancestor. The theme follows `data-fin-theme` and
`prefers-color-scheme`:

```css
.my-wallet {
  --fin-color-primary: #0284c7;
  --fin-border-radius-lg: 16px;
}
```

![The same screen in the dark theme](docs/images/demo-dark.png)

### Language

Text comes from `es` and `en` catalogs; the language is resolved from the closest
`lang` attribute, then `<html lang>`. Override any key without redefining the
rest:

```html
<section lang="en">
  <fin-amount-input
    label="Amount"
    currency="USD"
    locale="en-US"
    .messages=${{ 'error-max': 'That is more than your available balance' }}
  ></fin-amount-input>
</section>
```

## Architecture decisions

These are the choices worth arguing about, and why they went the way they did.

**Custom elements, not a framework wrapper.** The consumer is a bank migration
where the host app may change. A custom element is the only contract that
survives that. The cost is that styling crosses shadow boundaries only through
CSS custom properties and `::part`, so the token layer is designed first.

**Tokens in two layers.** Primitives (`--fin-color-blue-600`) are never used by
components; only semantic tokens (`--fin-color-text`, `--fin-color-error-border`)
are. That is what makes dark mode a token swap rather than a component rewrite,
and it is enforced by contrast tests that read the real computed values.

**A small i18n controller instead of `@lit/localize`.** `@lit/localize` assumes
one active language per application. Here the language can vary per container,
which matters when a page embeds a widget in another language. The controller
resolves `messages` → external resolver → active catalog → `es` → key, and it
supports `{name}` parameters and plural suffixes without adding a runtime
dependency.

**The core never imports the host app's tooling.** `@open-cells/localize` is
reached only through the optional `fin-elements/open-cells` entry point, via an
inverted dependency (`setMessageResolver`). The library works with zero knowledge
of Open Cells, and the adapter never fetches resources on its own.

**Sensitive data is a rendering constraint, not a style.** `fin-account-card`
writes only the masked number and the hidden balance to the DOM; the full number
and the real balance exist only as properties. Tests assert the full number and
amount never appear in the shadow tree. It is presentation-layer protection —
real protection belongs to the backend — but it survives screenshots, DOM
inspection and screen readers.

**Money and dates come from `Intl`, not a library.** Currency separators, decimal
digits and localized names are derived from `Intl`, and calendar dates are built
with `Date.UTC` so a browser west of UTC still shows March 3rd, not March 2nd.
Parsing follows the locale strictly and rejects ambiguous input instead of
guessing, because a silently wrong amount is worse than a visible error.

**Validation is native where possible.** Fields wrap real `<input>` and
`<select>` elements and report validity through `ElementInternals`. A component's
own error appears only after interaction, and an error set by the consumer always
wins.

## Accessibility

WCAG 2.1 AA is part of the definition of done, not a follow-up ticket.

- **Contrast** is asserted against the real computed styles, per theme. Tests
  caught a ghost button at 2.5:1 on the dark surface, which was fixed in the
  component rather than the test.
- **Not colour alone**: the error state adds a thicker dashed border and an icon;
  alerts add a distinct icon and a translated hidden type; income and expense
  carry signs.
- **Announcements**: error regions are persistent `aria-live` nodes whose content
  changes, so screen readers announce updates. The account card announces
  visibility changes but not automatic re-masking.
- **Keyboard**: visible focus rings from tokens, no focus traps, and selection
  controls that do not nest interactive elements.
- **Automated checks**: every component suite runs `axe-core` in light and dark
  themes and fails on any violation, and Storybook runs its a11y panel per story.

## Quality pipeline

```bash
pnpm run lint        # ESLint (lit, web components, JSDoc rules)
pnpm run format:check
pnpm test            # Vitest in a real browser (Chromium via Playwright)
pnpm run build       # tokens, locales.json and the library bundle
pnpm run build-storybook
```

277 tests run in a real browser, because computed styles and Shadow DOM behaviour
cannot be trusted in a simulated DOM. CI runs lint, formatting, tests, the
library build and the Storybook build on every pull request into `develop` or
`main`.

### Try it locally

```bash
pnpm install
pnpm run build
pnpm run preview   # serves the demo at /examples/index.html
pnpm run storybook # component catalog with theme and language switchers
```

## Documentation

| Document                                                 | Contents                                                                             |
| :------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| Storybook                                                | Component catalog with a11y checks; deploys to GitHub Pages from `main` (see below). |
| [docs/component-template.md](docs/component-template.md) | How to add a component, including the field base.                                    |
| [docs/i18n.md](docs/i18n.md)                             | Language resolution, overrides, plurals, custom resolvers.                           |
| [docs/money-format.md](docs/money-format.md)             | Formatting, parsing rules and separator ambiguity.                                   |
| [docs/date-format.md](docs/date-format.md)               | Calendar dates vs. dates with time, injectable clock.                                |
| [docs/open-cells.md](docs/open-cells.md)                 | Using the library inside Open Cells.                                                 |
| [CHANGELOG.md](CHANGELOG.md)                             | Release history.                                                                     |

## Storybook on GitHub Pages

`main` deploys Storybook to GitHub Pages through
`.github/workflows/deploy-storybook.yml`, which lints, runs the tests and builds
the static site before publishing. The site URL is the repository's Pages URL
(`https://jonathangn.github.io/oc-fin-elements/`). To deploy a fork, enable Pages
first:

- **Settings → Pages → Source: GitHub Actions**
- Protect `main` and `develop`, since CI runs on pull requests into either branch.

The workflow needs no secrets: it uses the `GITHUB_TOKEN` with the `pages` and
`id-token` permissions declared in the file, and asset URLs are relative so the
site works under the project subpath.

## Project workflow

The project is developed spec-first with OpenSpec: every feature starts as a
change under `openspec/changes/`, its scenarios are written before the code, and
the change is archived into `openspec/specs/` only when its tests pass. Branches
follow Gitflow (`feature/*` from `develop`), commits follow Conventional Commits,
and Husky runs linting and commit message checks on every commit.

## Contributing

Issues and pull requests are welcome. Please run `pnpm run lint`, `pnpm test` and
`pnpm run build` before opening a PR; the CI checks the same commands.

## License

MIT — see [LICENSE](LICENSE).
