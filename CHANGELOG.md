# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `fin-button`: primary, secondary, ghost and danger variants, loading state with a
  stable width, prefix/suffix slots and native form submit/reset.
- `fin-input`: label, hint and error with a persistent live region, native
  validation, password show/hide and the `formatValue`/`parseValue` extension hooks.
- `fin-select`: accessible wrapper around the native `<select>`, with options by
  property or slot and a translated placeholder.
- `fin-alert`: info, success, warning and error messages with severity roles, a
  distinct icon per variant and an optional dismiss button.
- `fin-amount-input`: money field that formats while typing, keeps an unformatted
  decimal `value`, validates `min`/`max` and publishes `numericValue`.
- `fin-account-card`: account card with the number masked to its last four digits
  and the balance hidden by default, with auto re-masking and a selectable mode.
- Shared `FinFieldMixin` with label, hint, error, unique ids, ARIA wiring and
  `ElementInternals` form participation.
- `FinMessages` controller with `es`/`en` catalogs, per-instance overrides,
  parameters and plural selection.
- `fin-elements/open-cells` adapter for `@open-cells/localize` as an optional peer
  dependency, plus a generated `locales.json`.
- Money and date utilities built on `Intl`, with calendar dates that do not shift
  with the time zone.
- Design tokens compiled to `--fin-*` custom properties with light and dark themes.
- Storybook catalog with theme and language toolbars and automated a11y checks.

## [0.1.0]

### Added

- Initial project scaffolding: Vite library build, design tokens, Vitest browser
  suite, Storybook, lint and formatting pipeline, and GitHub Actions CI.

[Unreleased]: https://github.com/jonathangn/oc-fin-elements/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/jonathangn/oc-fin-elements/releases/tag/v0.1.0
