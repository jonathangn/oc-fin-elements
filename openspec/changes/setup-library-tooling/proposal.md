## Why

fin-elements no tiene todavía código ni herramientas: sin una base de build, tokens, documentación, pruebas y CI no se puede construir ningún componente con calidad verificable. Este cambio deja el andamiaje listo para que los cambios siguientes (`add-core-components`, `add-flow-components`) solo añadan componentes, y demuestra desde el primer commit las prácticas que pide el rol Cells.

## What Changes

- Proyecto npm de librería ESM con Vite en modo librería, Lit 3 como única dependencia de runtime (peer/dependency) y JSDoc para tipos públicos (sin TypeScript en `src/`).
- Punto de entrada `src/index.js` que registra/exporta componentes, y exports por componente (`fin-elements/fin-<name>`) bajo el paquete npm `fin-elements`, con el CSS de tokens publicado aparte.
- Tokens de diseño en Sass (`src/styles/tokens/*.scss`) compilados a CSS custom properties `--fin-*` en dos capas (primitivos y semánticos), con temas claro y oscuro (`data-fin-theme` y `prefers-color-scheme`) y tokens de feedback (hint, error, éxito, deshabilitado), todos sobrescribibles por el proyecto consumidor.
- Storybook (web-components-vite) con plantilla de story, documentación de API pública (propiedades, eventos, slots, CSS parts, claves i18n) y controles globales de tema e idioma.
- Vitest en modo navegador (Chromium) con su API nativa y una prueba de humo del andamiaje.
- pnpm como gestor de paquetes, con lockfile `pnpm-lock.yaml`.
- ESLint + Prettier, `.editorconfig` existente respetado, commitlint para Conventional Commits y hooks de git ligeros.
- GitHub Actions: workflow de CI (lint, test, build en cada PR) y workflow de deploy de Storybook a GitHub Pages en `main`.
- README en inglés con instrucciones de desarrollo, flujo Gitflow y convención de commits.

## Capabilities

### New Capabilities
- `library-build`: empaquetado de la librería con Vite (ESM, exports, registro de custom elements, dependencias de runtime limitadas a Lit).
- `design-tokens`: tokens Sass compilados a custom properties `--fin-*` tematizables desde fuera.
- `component-docs`: Storybook como documentación viva y convención de stories por componente.
- `quality-pipeline`: lint, formato, pruebas unitarias, convención de commits y CI/CD en GitHub Actions.

### Modified Capabilities
<!-- Ninguna: el proyecto no tiene specs previos. -->

## Impact

- Archivos nuevos en la raíz: `package.json`, `vite.config.js`, `vitest.config.js`, configs de ESLint/Prettier/commitlint, `.storybook/`, `.github/workflows/`, `README.md`.
- Código nuevo: `src/index.js` y `src/styles/tokens/*.scss`; la prueba de humo define su propio elemento inline, sin publicar componentes de ejemplo.
- Dependencias: runtime `lit`; dev: vite, sass, storybook (+ addon-a11y), vitest (modo navegador con @vitest/browser-playwright), custom-elements-manifest analyzer, eslint y plugins, prettier, commitlint, husky, lint-staged (todas de desarrollo).
- Requisitos de la oferta cubiertos: Web Components, ES6, Sass, testing unitario, CI, Gitflow.

## Fuera de alcance

- Componentes reales (`fin-amount-input`, `fin-account-card`, etc.): se crean en cambios posteriores.
- Publicación en npm y versionado automático de releases.
- Infraestructura i18n, base de campos de formulario (label/hint/error) y componentes primitivos: se crean en el cambio `add-foundation`.
- Adaptador `fin-elements/open-cells` con `@open-cells/localize` (también en `add-foundation`).
- Pruebas de regresión visual.
- Pruebas de interacción en Storybook y pruebas E2E.
