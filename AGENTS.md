# AGENTS.md — fin-elements

Open source Web Components library (Lit 3) for banking/fintech UI. Consumed by the sibling app `../cells-wallet` (Open Cells).

## Workflow (OpenSpec, spec-driven)

- All work starts as an OpenSpec change: `/opsx:propose` → review → `/opsx:apply` → `/opsx:verify` → `/opsx:archive`.
- Project constraints live in `openspec/config.yaml` (`context` and `rules`). Read them before planning or coding.
- Do not implement anything that is not described in an approved change under `openspec/changes/`.

## Conventions

- Language: JavaScript ES2022 modules + JSDoc. No TypeScript in `src/`.
- Components: `src/components/fin-<name>/fin-<name>.js`, one custom element per folder, with `*.test.js` and `*.stories.js` next to it.
- Tag and event prefix: `fin-`. Events bubble and are composed.
- Styling: only `--fin-*` CSS custom properties inside components; tokens defined in `src/styles/tokens/*.scss`.
- Public API (properties, attributes, events, slots, CSS parts) documented in JSDoc and in the component story.
- Accessibility WCAG 2.1 AA is part of "done".

## Git

- Gitflow: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`. Feature branches start from `develop`.
- Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `ci:`).

## Definition of done

Lint, unit tests and build pass locally and in GitHub Actions; story added; spec scenarios covered by tests.
