# Design

## Context

El repositorio está vacío salvo `AGENTS.md`, `.editorconfig`, `.nvmrc`, `.gitignore` (ya ignora `dist/`, `storybook-static/`, `coverage/`) y la configuración de OpenSpec/agentes. No hay código ni `package.json`. Motivación y alcance en `proposal.md`; requisitos en `specs/`. Las restricciones del stack vienen de `openspec/config.yaml`.

## Goals / Non-Goals

**Goals:**
- Un único `pnpm install --frozen-lockfile && pnpm run lint && pnpm test && pnpm run build` reproducible local y en CI.
- Estructura de carpetas que los cambios siguientes solo rellenan con `src/components/fin-<name>/`.
- Que añadir un componente no requiera tocar configuración (build, stories y pruebas por convención de rutas).

**Non-Goals:**
- Publicar en npm, versionado automático o changelog generado.
- Decidir la API de componentes concretos.

## Decisions

**Estructura**
```
src/index.js                       # importa y re-exporta todos los componentes
src/components/fin-<name>/         # fin-<name>.js, .test.js, .stories.js
src/styles/tokens/*.scss           # _color, _spacing, _typography, _shape, _focus, tokens.scss
src/styles/tokens.scss             # entrada que emite :root { --fin-* }
.storybook/                        # main.js, preview.js
```

1. **Vite modo librería con múltiples entradas** (`src/index.js` + un glob de `src/components/*/fin-*.js`), formato ESM únicamente. Los exports por componente se declaran en `package.json#exports` (`./fin-<name>`). Alternativa descartada: Rollup directo; Vite ya es requisito y comparte config con Vitest y Storybook. `lit` se marca como externo del bundle y queda como única `dependency`.
2. **Tokens: Sass → CSS aparte** (`dist/tokens.css`) en lugar de inyectarlos desde JS. Así el consumidor decide dónde cargarlos y puede sobrescribirlos; los componentes solo leen `var(--fin-*)`. Se usan `@use` y mapas Sass para generar las custom properties; sin `@import`.
3. **Vitest en modo navegador (Playwright, Chromium)** con `@vitest/browser` y `@vitest/browser-playwright` (proveedor `playwright()`), usando el `expect`/`describe`/`it` nativo de Vitest y APIs del DOM. `@open-wc/testing` se descartó durante la implementación: depende del WebSocket de `@web/dev-server`, que Vitest no provee. Los pares de contraste y el Shadow DOM requieren estilos calculados reales, que happy-dom no garantiza. Alternativa: happy-dom, más rápido pero con falsos positivos en estilos y foco; se reconsidera si CI resulta lento. Añade Playwright como dependencia de desarrollo e instalación de Chromium en CI.
4. **Prueba de humo sin componente publicado**: la prueba define inline un elemento Lit mínimo para validar el entorno (render en Shadow DOM, sobrescritura de token desde un ancestro). Así no se publica código de ejemplo en `dist/`.
5. **Prueba de contraste de tokens** como prueba unitaria que lee los valores de ambos temas y calcula el ratio WCAG; evita depender de herramientas externas.
5b. **Tokens en dos capas y temas.** `_primitives.scss` guarda paleta y escalas; `_semantic-light.scss` y `_semantic-dark.scss` asignan tokens semánticos. El CSS emite `:root, [data-fin-theme="light"]` (claro), `[data-fin-theme="dark"]` y `@media (prefers-color-scheme: dark) { :root:not([data-fin-theme]) }`, de modo que el atributo siempre gana al sistema. Los componentes consumen solo tokens semánticos, así el proyecto consumidor reconfigura colores, bordes y radios sobrescribiendo unas pocas custom properties. Alternativa descartada: `color-scheme` + `light-dark()`, por soporte aún desigual y porque no permite forzar tema por contenedor con tokens propios.
5c. **i18n fuera de este cambio.** Este cambio solo prepara el terreno: Storybook expone un control de idioma que fija `<html lang>`, y la plantilla de story documenta las claves de mensajes. La infraestructura (mensajes por defecto, propiedad `messages`, adaptador opcional para `@open-cells/localize` como peerDependency opcional) se especifica en `add-foundation`; el núcleo no añade dependencias de runtime.
6. **Storybook `@storybook/web-components-vite`** con `addon-a11y` y `addon-docs`; la API pública sale de `custom-elements.json` generado con `@custom-elements-manifest/analyzer` a partir del JSDoc (dev dependency, ejecutado antes de Storybook). Alternativa: tablas escritas a mano en cada story, descartada por desincronización.

   *Desvío al implementar:* se instaló Storybook **10.6.7**. En la versión 10 `@storybook/addon-essentials` ya no se publica (docs, controls y actions viven en el core) y `setCustomElementsManifest` dejó de ser necesario: el renderer `web-components-vite` carga `custom-elements.json` desde la raíz del proyecto de forma automática, por lo que `preview.js` ya no importa `@storybook/web-components`. `addon-a11y` sí se instala explícitamente.
7. **ESLint (flat config) + `eslint-plugin-lit`, `eslint-plugin-wc` y `eslint-plugin-jsdoc`; Prettier** con `eslint-config-prettier`. `format:check` separado de `lint`.
8. **Commits: commitlint + husky** (`commit-msg` y `pre-commit` con lint-staged). Es dependencia de desarrollo, justificada por el requisito de Conventional Commits.
9. **CI en dos workflows**: `ci.yml` (PR hacia `develop`/`main`: `pnpm install --frozen-lockfile`, lint, format:check, test, build, build-storybook) y `deploy-storybook.yml` (push a `main`, acciones oficiales `upload-pages-artifact` y `deploy-pages`, con permisos mínimos `pages: write` e `id-token: write`). Node se toma de `.nvmrc` con `node-version-file`.
11. **pnpm como gestor de paquetes** (decisión tomada al implementar; `.nvmrc` fija Node 24). Todos los comandos de las specs y tareas usan `pnpm`; el lockfile es `pnpm-lock.yaml`, CI usa `pnpm/action-setup` y `pnpm install --frozen-lockfile`, y los scripts de instalación de `@parcel/watcher` se aprueban en `pnpm-workspace.yaml` (`allowBuilds`). Alternativa: npm, descartada por preferencia del autor y por instalación más rápida con caché en CI.
10. **Gitflow**: se documenta en README; la protección de ramas es configuración manual del repositorio (fuera de este cambio) y se anota en las tareas como verificación manual.

## Risks / Trade-offs

- [Vitest en navegador requiere Chromium en CI y es más lento] → Cachear Playwright en el workflow y mantener pocas pruebas de humo; plan B: happy-dom para pruebas sin estilos.
- [Versiones de Storybook/Vite incompatibles] → Fijar versiones exactas en `pnpm-lock.yaml` y verificar `build-storybook` en CI desde el primer PR.
- [Hooks de husky molestan en cambios documentales] → lint-staged solo sobre archivos modificados.
- [GitHub Pages debe habilitarse manualmente con fuente "GitHub Actions"] → Paso manual documentado en README y en la última tarea.

## Migration Plan

No hay migración: es un proyecto nuevo. Rollback: revertir el merge del feature branch. El deploy a Pages solo se activa tras el primer merge a `main`.

## Open Questions

- Nombre del repositorio de GitHub (afecta la URL base de Pages y `base` de Vite/Storybook). El paquete npm ya está decidido: `fin-elements`; la carpeta y el repo pueden seguir llamándose `fin-elements`. Se confirma al crear el repo remoto sin alterar specs.
