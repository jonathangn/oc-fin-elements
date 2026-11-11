# Tasks

## 1. Proyecto base y build de librería

- [ ] 1.1 Crear rama `feature/setup-library-tooling` desde `develop`; crear `package.json` (name `fin-ui`, type module, `engines` según `.nvmrc`, scripts vacíos de marcador) con `lit` como única dependency; verificar con `npm install` sin errores
- [ ] 1.2 Crear `vite.config.js` en modo librería (ESM, `lit` externo, entradas `src/index.js` + glob de componentes) y `src/index.js` vacío; verificar que `npm run build` genera `dist/` con código 0
- [ ] 1.3 Declarar `package.json#exports` (`.` y `./fin-<name>`, `./tokens.css`) y `files`; verificar con `npm pack --dry-run` que solo incluye `dist/`
- [ ] 1.4 Añadir `docs` de uso sin framework: página `examples/index.html` que carga el build; verificar abriéndola con `vite preview` sin errores en consola

## 2. Entorno de pruebas

- [ ] 2.1 Configurar Vitest en modo navegador (Playwright/Chromium) con `@open-wc/testing`, scripts `test` y `test:coverage`; verificar con una prueba de humo que monta un elemento Lit inline y valida su Shadow DOM
- [ ] 2.2 Configurar reporte de cobertura hacia `coverage/`; verificar que `npm run test:coverage` genera el reporte

## 3. Tokens de diseño con Sass

- [ ] 3.1 Crear `src/styles/tokens/` con `_primitives.scss`, `_spacing.scss`, `_typography.scss`, `_shape.scss`, `_focus.scss` y entrada `src/styles/tokens.scss` que emite las custom properties primitivas `--fin-*`; verificar que el CSS compilado contiene solo propiedades `--fin-*`
- [ ] 3.2 Añadir `_semantic-light.scss` y `_semantic-dark.scss` (surface, text, border, primary, hint, error, success, disabled, foco) con selectores `data-fin-theme` y `prefers-color-scheme`; verificar que el atributo gana sobre la preferencia del sistema
- [ ] 3.3 Integrar la compilación de tokens en el build para producir `dist/tokens.css`; verificar que el archivo existe tras `npm run build`
- [ ] 3.4 Prueba unitaria de contraste WCAG AA sobre los pares de ambos temas (texto, borde, error, foco); verificar que falla si se baja el contraste de un token y pasa con los valores definitivos
- [ ] 3.5 Pruebas unitarias de tema (atributo forzado, sistema oscuro) y de sobrescritura de un token desde un ancestro dentro de Shadow DOM; verificar que pasan

## 4. Calidad de código y commits

- [ ] 4.1 Configurar ESLint (flat config con plugins lit, wc, jsdoc) y scripts `lint`; verificar que falla ante una infracción introducida a propósito y pasa al revertirla
- [ ] 4.2 Configurar Prettier respetando `.editorconfig` y scripts `format` y `format:check`; verificar que `format:check` pasa sobre todo el repositorio
- [ ] 4.3 Configurar commitlint (Conventional Commits) y husky `commit-msg`; verificar que "cambios varios" se rechaza y "chore: add eslint config" se acepta
- [ ] 4.4 Configurar husky `pre-commit` con lint-staged (ESLint y Prettier sobre archivos modificados); verificar con un commit de prueba que solo procesa los archivos staged

## 5. Storybook

- [ ] 5.1 Instalar y configurar Storybook (web-components-vite, addon-docs, addon-a11y) con descubrimiento `src/components/*/*.stories.js`; verificar que `npm run build-storybook` termina con código 0
- [ ] 5.2 Cargar `tokens.css` en `.storybook/preview.js`; verificar en una story temporal que `--fin-color-primary` está definida
- [ ] 5.2b Añadir controles globales de tema (`data-fin-theme`) e idioma (`<html lang>`) en `.storybook/preview.js`; verificar en una story temporal que alternar a "dark" y "en" cambia el atributo y los tokens
- [ ] 5.3 Generar `custom-elements.json` con el analizador a partir del JSDoc y conectarlo a la documentación de Storybook como paso previo de `storybook` y `build-storybook`; verificar con un elemento de prueba que sus propiedades aparecen en la tabla de API
- [ ] 5.4 Crear plantilla de story y guía de componente en `docs/component-template.md` con secciones de propiedades, eventos, slots, CSS parts, claves i18n, variantes de hint/error, tema oscuro y accesibilidad; verificar que la plantilla se revisa contra la regla de `openspec/config.yaml`

## 6. CI/CD y documentación

- [ ] 6.1 Crear `.github/workflows/ci.yml` (PR a `develop` y `main`: `npm ci`, lint, format:check, test, build, build-storybook) con `node-version-file: .nvmrc` y caché de Playwright; verificar con `actionlint` o ejecutando el workflow en un PR de prueba
- [ ] 6.2 Crear `.github/workflows/deploy-storybook.yml` (push a `main`, permisos mínimos, `upload-pages-artifact` y `deploy-pages`); verificar con `actionlint` y que el disparador excluye `feature/*`
- [ ] 6.3 Escribir `README.md` en inglés (instalación, scripts, estructura, uso con y sin framework, Gitflow, Conventional Commits, activar GitHub Pages con fuente "GitHub Actions"); verificar siguiendo el README en un checkout limpio sin pasos no documentados
- [ ] 6.4 Verificación final: en un checkout limpio ejecutar `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build` y `npm run build-storybook`; verificar que todo termina en verde localmente y en GitHub Actions

## Workflow follow-up

- Verificación manual: activar GitHub Pages (fuente GitHub Actions) y proteger `main` y `develop` en la configuración del repositorio.
- Resumir lo entregado y las pruebas que lo cubren antes de archivar el cambio.
