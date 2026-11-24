## Why

Open Cells no incluye componentes de UI, así que fin-elements debe aportar tanto los primitivos como las reglas compartidas (textos traducibles, etiquetas, ayudas y errores). Si cada componente de dominio resolviera i18n y validación por su cuenta, serían inconsistentes y difíciles de mantener. Este cambio crea esa base una sola vez, antes de `add-core-components` y `add-flow-components`.

## What Changes

- Infraestructura i18n: mensajes por defecto `es` y `en` por componente, propiedad `messages` para sobrescribirlos, idioma tomado de `lang` (del elemento o de `<html lang>`) y reactividad ante cambios de idioma.
- Base compartida de campos de formulario (mixin) con label, hint, error, `required`, `disabled`, `invalid`, asociación a formularios nativos y cableado ARIA.
- Componentes primitivos con prefijo `fin-`: `fin-button`, `fin-input`, `fin-select` (envuelve `<select>` nativo) y `fin-alert`.
- Adaptador opcional `fin-elements/open-cells` que conecta los mensajes con `@open-cells/localize` (peerDependency opcional) y publica el `locales.json` de la librería.
- Una story por componente con variantes de hint, error, deshabilitado, tema claro/oscuro e idioma.

## Capabilities

### New Capabilities
- `i18n`: resolución de mensajes por idioma, sobrescritura por `messages`, reactividad y adaptador opcional para Open Cells.
- `form-field`: base compartida de label, hint, error, estados y asociación a formularios para todo control.
- `fin-button`: botón con variantes, estado de carga y acceso por teclado.
- `fin-input`: campo de texto con tipos básicos, usado como base de `fin-amount-input` y `fin-otp-input`.
- `fin-select`: selector basado en `<select>` nativo con opciones por propiedad o slot.
- `fin-alert`: mensaje en línea (info, éxito, advertencia, error) con rol anunciable.

### Modified Capabilities
<!-- Ninguna: `setup-library-tooling` aún no está archivado, así que no hay specs principales que modificar. -->

## Impact

- Código nuevo en `src/core/` (i18n, base de campos) y `src/components/fin-{button,input,select,alert}/`; `src/index.js` los registra.
- Nuevo entry point `fin-elements/open-cells` y archivo `locales/locales.json` generado.
- Dependencias: ninguna de runtime nueva; `@open-cells/localize` como `peerDependency` opcional (`peerDependenciesMeta.optional`) y dependencia de desarrollo para probar el adaptador.
- Depende de `setup-library-tooling` (build, tokens, tema, Storybook, Vitest).
- Requisitos de la oferta cubiertos: Cells/Web Components, ES6, Sass, testing unitario, accesibilidad.

## Fuera de alcance

- `fin-amount-input`, `fin-account-card`, `fin-transaction-list`, `fin-otp-input`, `fin-stepper` (cambios posteriores).
- Componentes opcionales: badge, toggle, textarea, checkbox, radio y chip.
- Más idiomas que `es` y `en`, formato de moneda y fechas (lo asume `fin-amount-input` y los componentes de dominio), y lenguajes de derecha a izquierda.
- Un selector personalizado con listbox propio, validación por esquemas y librerías de formularios.
