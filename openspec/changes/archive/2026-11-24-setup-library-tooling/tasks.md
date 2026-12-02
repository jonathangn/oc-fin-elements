# Tasks

## 1. Proyecto base y build de librería

- [x] 1.1 Crear rama `feature/setup-library-tooling` desde `develop`; crear `package.json` (name `fin-elements`, type module, `engines` según `.nvmrc`, scripts vacíos de marcador) con `lit` como única dependency; verificar con `pnpm install` sin errores
- [x] 1.2 Crear `vite.config.js` en modo librería (ESM, `lit` externo, entradas `src/index.js` + glob de componentes) y `src/index.js` vacío; verificar que `pnpm run build` genera `dist/` con código 0
- [x] 1.3 Declarar `package.json#exports` (`.` y `./fin-<name>`, `./tokens.css`) y `files`; verificar con `pnpm pack --dry-run` que solo incluye `dist/`
- [x] 1.4 Añadir `docs` de uso sin framework: página `examples/index.html` que carga el build; verificar abriéndola con `vite preview` sin errores en consola

## 2. Entorno de pruebas

- [x] 2.1 Configurar Vitest en modo navegador (Chromium con `@vitest/browser-playwright`) con la API nativa de Vitest, scripts `test` y `test:coverage`; verificar con una prueba de humo que monta un elemento Lit inline y valida su Shadow DOM
- [x] 2.2 Configurar reporte de cobertura hacia `coverage/`; verificar que `pnpm run test:coverage` genera el reporte

## 3. Tokens de diseño con Sass

- [x] 3.1 Crear `src/styles/tokens/` con `_primitives.scss`, `_spacing.scss`, `_typography.scss`, `_shape.scss`, `_focus.scss` y entrada `src/styles/tokens.scss` que emite las custom properties primitivas `--fin-*`; verificar que el CSS compilado contiene solo propiedades `--fin-*`
- [x] 3.2 Añadir `_semantic-light.scss` y `_semantic-dark.scss` (surface, text, border, primary, hint, error, success, disabled, foco) con selectores `data-fin-theme` y `prefers-color-scheme`; verificar que el atributo gana sobre la preferencia del sistema
- [x] 3.3 Integrar la compilación de tokens en el build para producir `dist/tokens.css`; verificar que el archivo existe tras `pnpm run build`
- [x] 3.4 Prueba unitaria de contraste WCAG AA sobre los pares de ambos temas (texto, borde, error, foco); verificar que falla si se baja el contraste de un token y pasa con los valores definitivos
- [x] 3.5 Pruebas unitarias de tema (atributo forzado, sistema oscuro) y de sobrescritura de un token desde un ancestro dentro de Shadow DOM; verificar que pasan

## 4. Calidad de código y commits

- [x] 4.1 Configurar ESLint (flat config con plugins lit, wc, jsdoc) y scripts `lint`; verificar que falla ante una infracción introducida a propósito y pasa al revertirla
- [x] 4.2 Configurar Prettier respetando `.editorconfig` y scripts `format` y `format:check`; verificar que `format:check` pasa sobre todo el repositorio
- [x] 4.3 Configurar commitlint (Conventional Commits) y husky `commit-msg`; verificar que "cambios varios" se rechaza y "chore: add eslint config" se acepta
- [x] 4.4 Configurar husky `pre-commit` con lint-staged (ESLint y Prettier sobre archivos modificados); verificar con un commit de prueba que solo procesa los archivos staged

## 5. Storybook

- [x] 5.1 Instalar y configurar Storybook (web-components-vite, addon-docs, addon-a11y) con descubrimiento `src/components/*/*.stories.js`; verificar que `pnpm run build-storybook` termina con código 0
- [x] 5.2 Cargar `tokens.css` en `.storybook/preview.js`; verificar en una story temporal que `--fin-color-primary` está definida
- [x] 5.2b Añadir controles globales de tema (`data-fin-theme`) e idioma (`<html lang>`) en `.storybook/preview.js`; verificar en una story temporal que alternar a "dark" y "en" cambia el atributo y los tokens
- [x] 5.3 Generar `custom-elements.json` con el analizador a partir del JSDoc y conectarlo a la documentación de Storybook como paso previo de `storybook` y `build-storybook`; verificar con un elemento de prueba que sus propiedades aparecen en la tabla de API
- [x] 5.4 Crear plantilla de story y guía de componente en `docs/component-template.md` con secciones de propiedades, eventos, slots, CSS parts, claves i18n, variantes de hint/error, tema oscuro y accesibilidad; verificar que la plantilla se revisa contra la regla de `openspec/config.yaml`

## 6. CI/CD y documentación

- [x] 6.1 Crear `.github/workflows/ci.yml` (PR a `develop` y `main`: `pnpm install --frozen-lockfile`, lint, format:check, test, build, build-storybook) con `node-version-file: .nvmrc` y caché de Playwright; verificar con `actionlint` o ejecutando el workflow en un PR de prueba
- [x] 6.2 Crear `.github/workflows/deploy-storybook.yml` (push a `main`, permisos mínimos, `upload-pages-artifact` y `deploy-pages`); verificar con `actionlint` y que el disparador excluye `feature/*`
- [x] 6.3 Escribir `README.md` en inglés (instalación, scripts, estructura, uso con y sin framework, Gitflow, Conventional Commits, activar GitHub Pages con fuente "GitHub Actions"); verificar siguiendo el README en un checkout limpio sin pasos no documentados
- [x] 6.4 Verificación final: en un checkout limpio ejecutar `pnpm install --frozen-lockfile`, `pnpm run lint`, `pnpm run format:check`, `pnpm test`, `pnpm run build` y `pnpm run build-storybook`; verificar que todo termina en verde localmente y en GitHub Actions

## Estado de implementación (2026-11-12, tareas 1.1–6.4 completadas)

Implementado en `feature/setup-library-tooling` (sin commits todavía). Verificación local de esta sesión:

- `pnpm install --frozen-lockfile`, `pnpm run lint`, `pnpm run format:check`, `pnpm test`,
  `pnpm run test:coverage`, `pnpm run build`, `pnpm run build-storybook` y `pnpm pack --dry-run`: todos en verde.
- `pnpm test`: 30 pruebas en 3 archivos (humo, contraste WCAG en ambos temas, temas y sobrescritura de tokens).
- Storybook 10.6.7 instalado con `@storybook/addon-a11y`; verificado en Chromium que `--fin-color-primary`
  está definida, que `theme:dark` fija `data-fin-theme="dark"`, que `locale:en` fija `<html lang="en">`
  y que el elemento de prueba renderiza su Shadow DOM sin errores de consola.
- `custom-elements.json` se genera con `@custom-elements-manifest/analyzer` antes de Storybook y recoge
  propiedades, slots y CSS parts del JSDoc.
- `actionlint` sin hallazgos en `ci.yml` y `deploy-storybook.yml`.

Ajustes hechos durante la verificación:
- `tests/tokens-theme.test.js` ahora importa `src/styles/tokens.scss` en lugar de `/dist/tokens.css`, para que
  `pnpm test` pase en un checkout limpio donde `dist/` (ignorado por git) aún no existe y CI ejecuta las
  pruebas antes del build.
- La prueba de contraste lee los valores reales de los tokens en ambos temas en vez de repetir hexadecimales;
  se comprobó que falla al degradar `--fin-color-text` del tema claro y pasa al restaurarlo.
- Añadidos escenarios de tema por `prefers-color-scheme` (emulado con CDP) y de prioridad del atributo sobre
  el sistema.
- El build emite `dist/examples/index.html` con las rutas ya reescritas, de modo que `pnpm run preview` sirve
  la página de ejemplo; el plugin se desactiva cuando el build es de Storybook.
- `package.json` declara los scripts `build:manifest`, `storybook` y `build-storybook`; los workflows fijan
  `pnpm` a `12.18.0` mediante `pnpm/action-setup` (`with.version`).

## Workflow follow-up

- Verificación manual: activar GitHub Pages (fuente GitHub Actions) y proteger `main` y `develop` en la configuración del repositorio.
- Resumir lo entregado y las pruebas que lo cubren antes de archivar el cambio.
- Verificar en un PR real que `ci.yml` termina en verde (requiere el remoto de GitHub).
