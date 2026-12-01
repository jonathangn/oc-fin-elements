# Tasks

## 1. Formato de fechas (date-format)

- [x] 1.1 Crear rama `feature/add-flow-components` desde `develop` (con los cambios previos integrados) e implementar `src/core/format/date.js` con `formatDate`, `dayKey` y fechas de calendario sin desfase (`Date.UTC` + `timeZone: 'UTC'`); verificar con pruebas de "2026-03-03" en zonas al oeste y al este de UTC y de fecha con hora en `America/Bogota`
- [x] 1.2 Implementar `groupLabel` ("Hoy", "Ayer" con `Intl.RelativeTimeFormat`, fecha larga para el resto), `setClock` y manejo de fechas inválidas con advertencia en desarrollo; verificar con pruebas de hoy, ayer, día lejano, reloj fijo en `es-CO` y `en-US`, y "no-es-fecha"
- [x] 1.3 Añadir la opción `signDisplay` a `formatMoney` sin alterar su comportamiento previo; verificar con pruebas de "+120.000", "−85.000" y las pruebas existentes en verde
- [x] 1.4 Documentar el módulo en `docs/date-format.md` (reloj inyectable, fechas de calendario frente a fechas con hora); verificar que los ejemplos corren tal como están escritos

## 2. fin-otp-input

- [x] 2.1 Implementar `fin-otp-input` sobre `FinFieldMixin` con un único `<input>` (`autocomplete="one-time-code"`, `inputmode="numeric"`, `maxlength`), `length` de 4 a 8 y casillas visuales; verificar con pruebas de render por defecto, estructura accesible (un solo campo) y límites de `length`
- [x] 2.2 Implementar sanitización de dígitos y truncado en `input` y `paste` (espacios, guiones y texto con ruido); verificar con pruebas de "12ab34", "1234567", "123 456" y "Tu código es 482913"
- [x] 2.3 Implementar la casilla activa desde `selectionStart`, el mapeo de `pointerdown` a casilla y el ocultamiento del caret; verificar con pruebas de escritura progresiva, toque en una casilla y flechas, Inicio y Fin
- [x] 2.4 Implementar `fin-complete` (una vez por transición), `fin-input`/`fin-change`, `clear()`, `focus()` y deshabilitado; verificar con pruebas de completar, borrar y completar de nuevo, y de `clear()` con foco devuelto
- [x] 2.5 Implementar `masked` (puntos, `type="password"`, atributos contra gestores de contraseñas) y estado de error con borde e icono; verificar con una prueba de que el DOM visible no contiene los dígitos y de que el error se anuncia
- [x] 2.6 Implementar validación de longitud (`required`, `error-incomplete` tras `blur`) y descripción accesible `digit-count`, con claves `fin-otp-input.*` en `es` y `en`; verificar con pruebas de cada mensaje, idioma `en` y paridad de `locales.json`
- [x] 2.7 Participación en formularios (`FormData`, `reset`), estilos con tokens, objetivo táctil de 44 px y `prefers-reduced-motion`; verificar con pruebas de `FormData`, contraste en ambos temas y axe sin violaciones
- [x] 2.8 Story `fin-otp-input.stories.js` (longitudes, error, enmascarado, deshabilitado, tema oscuro, idioma) con JSDoc de API pública y ejemplo de patrón "limpiar tras código rechazado"; verificar `pnpm run build-storybook`

## 3. fin-transaction-list

- [x] 3.1 Implementar `fin-transaction-list` con agrupación por día (cálculo en `willUpdate`, `repeat` con clave `id`), encabezados de grupo y partes CSS; verificar con pruebas de dos días, orden respetado con días intercalados y etiquetas "Hoy"/"Ayer" con reloj fijo
- [x] 3.2 Implementar el monto firmado con icono y texto oculto de tipo (`signDisplay`), y las etiquetas de estado pendiente y fallido; verificar con pruebas de ingreso, egreso, sin estado y pendiente en `es` y `en`
- [x] 3.3 Implementar estados excluyentes (carga con esqueleto y `role="status"`, vacío con slot, error con `fin-alert` y reintento `fin-retry`); verificar con pruebas de cada estado, prioridad `loading` > `error` > vacío y de que no se muestran movimientos con `error`
- [x] 3.4 Implementar `selectable` (botones con `aria-label` de `row-label`, `fin-transaction-select`) y orden de lectura de filas no seleccionables; verificar con pruebas de teclado, de filas no enfocables sin `selectable` y del nombre accesible de una fila
- [x] 3.5 Definir las claves `fin-transaction-list.*` en `es` y `en`, estilos con tokens, foco visible, responsive móvil y `content-visibility` por grupo; verificar con paridad de `locales.json`, contraste en ambos temas y axe sin violaciones
- [x] 3.6 Prueba de rendimiento acotado con 200 movimientos; verificar que el render completo termina dentro de un presupuesto razonable en Chromium y documentar el límite en la story
- [x] 3.7 Story `fin-transaction-list.stories.js` (con datos, carga, vacío, error, seleccionable, 200 movimientos, tema oscuro, idioma) con JSDoc de API pública; verificar `pnpm run build-storybook`

## 4. fin-stepper

- [x] 4.1 Implementar `fin-stepper` controlado con `steps`, `current`, estados derivados, indicadores distintos por estado, `<nav>` con `<ol>` y `aria-current="step"`; verificar con pruebas de segundo paso de tres, un único `aria-current` y nombres con estado en `es`
- [x] 4.2 Implementar navegación a pasos completados (`fin-step-select`), pasos actual y pendientes no interactivos, y valores fuera de rango con advertencia; verificar con pruebas de volver al primer paso, intento sobre un paso pendiente, `current="7"` con 3 pasos y `steps` vacío
- [x] 4.3 Implementar la región `aria-live` que anuncia el cambio de paso sin anunciar la primera renderización; verificar con pruebas de avanzar de 0 a 1 y de primera renderización vacía
- [x] 4.4 Implementar el resumen compacto con container queries y barra de progreso; verificar con pruebas en contenedores de 320 px y de escritorio y sin desplazamiento horizontal en 320 px
- [x] 4.5 Definir las claves `fin-stepper.*` en `es` y `en`, estilos con tokens y foco visible; verificar con paridad de `locales.json`, resumen "Step 2 of 3" en inglés, contraste en ambos temas y axe sin violaciones
- [x] 4.6 Story `fin-stepper.stories.js` (3 pasos, cada paso actual, navegación hacia atrás controlada por el consumidor, móvil, tema oscuro, idioma) con JSDoc de API pública y nota sobre gestión del foco por la página; verificar `pnpm run build-storybook`

## 5. Integración

- [x] 5.1 Registrar los tres componentes en `src/index.js` y como exports por componente, y regenerar `locales.json`; verificar con una prueba que importa el punto de entrada y comprueba `customElements.get` de los tres tags y con la prueba de paridad de claves
- [x] 5.2 Actualizar `README.md` y `docs/open-cells.md` con ejemplos de página que enlaza canales con `fin-otp-input`, `fin-transaction-list` y `fin-stepper`; verificar que los ejemplos funcionan en `examples/index.html`
- [ ] 5.3 Revisión manual en Safari iOS y Chrome Android (autocompletado de SMS, pegado, toque en casillas, teclado numérico) y con un lector de pantalla (VoiceOver o NVDA) para OTP, lista y stepper; registrar el resultado en el PR y verificar que no queda ningún caso abierto o que se documenta como limitación conocida
- [x] 5.4 Verificación final: ejecutar `pnpm run lint`, `pnpm run format:check`, `pnpm test`, `pnpm run build` y `pnpm run build-storybook`; verificar que todo termina en verde localmente y en GitHub Actions

## Estado al archivar (2026-12-01)

- Verificación automática en verde: `pnpm run lint`, `pnpm run format:check`, `pnpm test` (383 pruebas en 20 archivos), `pnpm run build`, `pnpm run build-storybook` y `openspec validate --strict`.
- Se añadió la prueba de Backspace en `fin-otp-input` (escenario "Borrar"), que no estaba cubierta.
- 5.3 queda **pendiente** como limitación conocida: la revisión manual en Safari iOS, Chrome Android y con lector de pantalla no se ha hecho. Hay que registrarla en el PR antes de publicar una versión.

## Workflow follow-up

- Resumir lo entregado y las pruebas que lo cubren antes de archivar el cambio.
- Archivar `setup-library-tooling`, `add-foundation` y `add-core-components` antes que este cambio.
