# Design

## Context

Depende de `setup-library-tooling` (build Vite, tokens con tema claro/oscuro, Storybook con controles de tema e idioma, Vitest en navegador). Open Cells no aporta componentes de UI; su única convención de i18n es `@open-cells/localize` (JSON idioma → clave → texto, función `t()`, eventos `app-localize-*` en `window`). Motivación y alcance: ver `proposal.md`; requisitos: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Una sola implementación de i18n y de comportamiento de campo que reutilicen los 4 primitivos y, después, los componentes de dominio.
- Funcionar en una página HTML sin Open Cells y mejorar su integración cuando está presente.

**Non-Goals:**
- Soportar más de `es` y `en`, o RTL.
- Reimplementar controles nativos (select, input) con widgets personalizados.

## Decisions

**Estructura**
```
src/core/i18n/        # messages-controller.js, lang.js, resolver.js, registry.js
src/core/field/       # fin-field-mixin.js (label, hint, error, form, ids)
src/core/icons.js     # SVG inline mínimos (info, success, warning, error, eye, close)
src/open-cells/       # entry fin-elements/open-cells (adaptador)
src/components/fin-{button,input,select,alert}/
scripts/build-locales.js   # genera dist/locales/locales.json
```

1. **i18n propio mínimo, no `@lit/localize`.** `@lit/localize` es global por aplicación (un idioma activo) y añadiría una dependencia de runtime; aquí el idioma debe poder variar por contenedor (`lang` en un ancestro). Un `ReactiveController` (`FinMessages`) por componente resuelve `t(key)` con prioridad: propiedad `messages` → resolver externo (si hay adaptador) → catálogo propio del idioma → catálogo `es` → clave. Cada componente declara `static messages = { es: {...}, en: {...} }` con claves cortas; el prefijo `fin-elements.<componente>.` se añade al consultar el resolver externo.
2. **Detección de idioma.** Se recorre el árbol compuesto (atravesando shadow roots) hasta el primer `lang`, luego `<html lang>`, luego `es`. Un único `MutationObserver` global sobre `document` (filtro `lang`, `subtree`) notifica a los controladores registrados, en lugar de uno por componente. Alternativa descartada: observar cada ancestro, por costo y complejidad.
3. **Adaptador Open Cells por inversión de dependencia.** El núcleo expone `setMessageResolver(fn)`; `fin-elements/open-cells` importa `t` de `@open-cells/localize` (peerDependency opcional, `peerDependenciesMeta.optional: true`), lo registra y escucha en `window` los eventos `app-localize-resources-loaded` y `app-localize-status-change` para volver a renderizar. Si la clave no está en la app, `t` devuelve `null` y se usa el catálogo propio (mismo patrón `t(key) ?? fallback` de la documentación oficial). El adaptador **no** usa `updateWhenLocaleResourcesChange` ni `LocalizeMixin`, porque disparan la descarga automática de `locales/locales.json`; la carga de recursos pertenece a la app, como indica la documentación ("the application should provide the final texts"). La app puede incorporar `locales.json` de fin-elements fusionándolo en su build o cargándolo como segundo archivo con `setUrl` + `setUseBundles(true)`; ambas rutas se documentan.
3b. **Parámetros y plurales sin ICU completo.** El núcleo soporta `{nombre}` y selección de plural por sufijo de clave (`-one`/`-other`) con `Intl.PluralRules`, suficiente para "Paso {current} de {total}" y "{count} movimientos" en los componentes de dominio. El adaptador pasa al resolver la clave ya resuelta y los parámetros, así que quien use MessageFormat en su app puede definir mensajes más ricos. Alternativa descartada: incluir `intl-messageformat` (dependencia de runtime). 
3c. **Sin acoplamiento al estado de Open Cells.** Los componentes son presentacionales: reciben datos por propiedades y emiten eventos `fin-*`; no importan `@open-cells/core` ni controllers. Las páginas de la app enlazan canales (`inbounds`/`outbounds`) con las propiedades de los componentes. Así fin-elements sigue funcionando en cualquier página HTML y la documentación oficial de interoperabilidad (cualquier web component se integra con Open Cells) se cumple sin adaptadores adicionales.
4. **`locales.json` generado a partir de los catálogos**, nunca escrito a mano, con una prueba de paridad que falla si `es` y `en` no tienen las mismas claves.
5. **`FinFieldMixin` en vez de una clase base única.** Aporta `label`, `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `value`, ids únicos, `formAssociated` con `ElementInternals` (`setFormValue`, `setValidity`, `formResetCallback`, `formDisabledCallback`) y un método `renderField(control)` que pinta label, control y feedback. `fin-input` y `fin-select` solo implementan su control. Alternativa: componente `fin-field` envolvente; descartada porque obligaría al consumidor a anidar elementos y complicaría el foco y los ids entre shadow roots.
6. **Región `aria-live` persistente para errores.** El contenedor existe siempre y solo cambia su contenido; crear el nodo junto con el mensaje hace que algunos lectores no lo anuncien. `aria-describedby` apunta al hint o al error vigente. Un error reemplaza al hint.
7. **Eventos.** El `input` nativo ya sale del Shadow DOM (compuesto); se deja pasar y se emite además `fin-input` y `fin-change` con `detail.value`. El `change` nativo no cruza el Shadow DOM, así que `fin-change` es el canónico.
8. **`fin-button`** envuelve un `<button>` nativo. Como un botón dentro del Shadow DOM no envía el formulario del host, `type="submit"|"reset"` llama a `internals.form.requestSubmit()` o `reset()`. No aporta `name`/`value` al formulario (limitación aceptada para el MVP). `loading` mantiene el ancho midiendo el contenido antes de mostrar el indicador.
9. **`fin-input` extensible.** Expone ganchos protegidos documentados (`formatValue(raw)`, `parseValue(displayed)`) que `fin-amount-input` y `fin-otp-input` sobrescribirán; así el valor mostrado y `value` pueden diferir.
10. **`fin-select` envuelve `<select>` nativo**, sincroniza opciones de `options` o del slot con un `slotchange`, y mantiene la opción de placeholder deshabilitada.
11. **Iconos como SVG inline** (sin librería de iconos) en `src/core/icons.js`: menos peso y sin dependencia.
12. **Accesibilidad automatizada con `axe-core` (solo desarrollo)** ejecutado en las pruebas de cada componente en tema claro y oscuro, además de pruebas de teclado y ARIA. Sin dependencia de runtime.

## Risks / Trade-offs

- [El árbol compuesto con `lang` es más costoso que `closest`] → Resolver una vez al conectar y solo recalcular al notificar el observador global.
- [`@open-cells/localize` cambia su API (API verificada en la documentación oficial y en GitHub, versión 1.2.0 no verificada en npm)] → Aislar el uso en un único archivo del adaptador y cubrirlo con una prueba contra la versión instalada; fijar rango `^1.2.0` en `peerDependencies`.
- [Controles de formulario con `ElementInternals` tienen soporte desigual en navegadores antiguos] → Soportar evergreen; documentarlo en el README.
- [El alcance de 4 primitivos + 2 bases es grande para un fin de semana] → Orden de tareas por dependencia; si falta tiempo, `fin-select` es lo primero que se mueve a un cambio posterior.
- [Duplicar claves entre catálogos y `locales.json`] → Archivo generado + prueba de paridad.

## Migration Plan

Sin migración. Rollback: revertir el merge de `feature/add-foundation`. Los componentes de dominio de cambios posteriores dependen de `FinFieldMixin`, `FinMessages` y `fin-input`, por lo que su API pública se considera estable desde este cambio.

## Open Questions

- Estilo exacto de los iconos y del indicador de carga (se decide al diseñar las stories sin afectar specs ni tareas).
