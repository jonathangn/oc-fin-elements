# Design

## Context

Se apoya en `add-foundation` (`FinFieldMixin`, `FinMessages` con parámetros y plurales, `fin-alert`, `fin-button`, tokens con tema claro/oscuro) y en `add-core-components` (`money-format`). Los consumidores en cells-wallet son el login (OTP), el dashboard y detalle de cuenta (lista de movimientos) y el paso a paso de la transferencia (stepper). Motivación y alcance: ver `proposal.md`; requisitos: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que los tres componentes sean presentacionales y controlados por propiedades y eventos, sin conocer canales ni la API de datos.
- Que OTP y stepper sean correctos con teclado, lectores de pantalla y autocompletado móvil.

**Non-Goals:**
- Virtualización, paginación, filtros y búsqueda en la lista.
- Gestión del foco entre pasos del flujo (la hace la página) y cuenta regresiva o reenvío del OTP.

## Decisions

**Estructura**
```
src/core/format/date.js        # formatDate, dayKey, groupLabel, setClock
src/components/fin-transaction-list/
src/components/fin-otp-input/
src/components/fin-stepper/
```

1. **`date.js` con `Intl.DateTimeFormat` y `Intl.RelativeTimeFormat`.** Las fechas "YYYY-MM-DD" se interpretan como fecha de calendario: se construye `Date.UTC(y, m-1, d)` y se formatea con `timeZone: 'UTC'`, así no hay desfase en ninguna zona del navegador. Las fechas con hora se convierten con `time-zone` (o la del navegador) y el día se obtiene con `formatToParts`. "Hoy"/"Ayer" salen de `RelativeTimeFormat(locale, { numeric: 'auto' })` con la diferencia de días entre claves de día, con inicial mayúscula según el locale, sin claves i18n propias. El "ahora" viene de una función de reloj sustituible (`setClock`) para pruebas deterministas. Alternativa descartada: librerías de fechas (dependencia de runtime).
2. **`formatMoney` gana la opción `signDisplay`** (valores de `Intl.NumberFormat`) para mostrar "+" y "−" con el signo del locale. Es un cambio aditivo al módulo de `add-core-components`, cubierto con pruebas en este cambio.
3. **`fin-transaction-list` calcula los grupos en `willUpdate`** solo cuando cambian `transactions`, `locale` o `time-zone`, y renderiza con la directiva `repeat` de Lit (incluida en `lit`) usando `id` como clave. Mantiene el orden recibido y abre un grupo nuevo en cada cambio de día.
4. **Fila accesible.** Cada grupo es un `<section>` con `<h3>` y un `<ul>`. Con `selectable`, la fila es un `<button>` con `aria-label` compuesto con el mensaje `row-label` (descripción, tipo, monto formateado y fecha larga). Sin `selectable`, la fila es texto en un orden de lectura que forma la misma frase (descripción, tipo oculto visualmente, monto, estado), sin `aria-label` en el `<li>` porque los lectores no lo anuncian de forma fiable.
5. **Monto con signo, icono y texto oculto de tipo**, sin depender del color; el signo viene de `signDisplay`. Los iconos son SVG inline del núcleo de `add-foundation`.
6. **Estados excluyentes con prioridad:** `loading` > `error` > vacío > lista. El esqueleto se marca `aria-hidden`; un `role="status"` aparte anuncia el mensaje de carga. El error usa `fin-alert` y un `fin-button` de reintento, sin conservar movimientos viejos para no mostrar datos obsoletos.
7. **Sin virtualización; límite documentado de 200 movimientos.** Alternativa: `content-visibility: auto` por grupo para mejorar el render en móviles; se incluye como mejora de CSS, no como requisito.
8. **`fin-otp-input` usa un único `<input>` nativo** con las casillas como capa visual (el texto del input es transparente y se superpone). Ventajas: autocompletado de SMS (`autocomplete="one-time-code"`), pegado, lectores de pantalla y participación en formularios sin gestionar seis campos. Alternativa descartada: seis inputs con movimiento de foco, que se anuncian como seis campos, complican el autocompletado y el pegado y rompen con el borrado en algunos teclados móviles.
9. **Casilla activa desde `selectionStart`.** Para que tocar una casilla coloque el cursor donde se espera, un `pointerdown` calcula el índice por la posición horizontal y llama a `setSelectionRange`, acotado al largo del valor. El caret nativo se oculta.
10. **Sanitización en `input` y `paste`.** Se conservan solo dígitos (se descarta el ruido de "Tu código es 482913") y se trunca a `length`; el autocompletado del navegador dispara `input` con el valor completo y recibe el mismo tratamiento.
11. **`fin-complete` se emite una vez por transición** a completo; un indicador interno se reinicia cuando el valor vuelve a ser incompleto. `clear()` vacía el valor, limpia el error propio y enfoca el input.
12. **Enmascarado con `type="password"`** más `autocomplete="one-time-code"` y atributos para que los gestores de contraseñas no lo ofrezcan; las casillas muestran puntos. Por defecto no se enmascara: los OTP por SMS suelen verse.
13. **`fin-stepper` es controlado.** Deriva estados de `current` y emite `fin-step-select` solo desde pasos completados; no navega por sí mismo. Evita estados duplicados con el router de la app. La región `aria-live` se actualiza en `updated()` cuando `current` cambia respecto del valor anterior y no en la primera renderización.
14. **Responsive con container queries** (`container-type: inline-size` en el host): bajo cierto ancho se muestra el resumen "Paso N de M" con barra de progreso y la lista queda disponible solo para lectores de pantalla. Alternativa: media queries de viewport, descartada porque el componente puede vivir en contenedores estrechos de escritorio.
15. **Sin acoplamiento a Open Cells:** como en los demás componentes, solo propiedades y eventos `fin-*`; las páginas del wallet enlazan canales a ellos.

## Risks / Trade-offs

- [El mapeo de toques a casillas puede fallar con zoom, fuentes del sistema o teclados con IME] → Pruebas con dispositivos emulados; verificación manual en Safari iOS y Chrome Android del autocompletado de SMS y el pegado antes de archivar (CI solo corre Chromium).
- [Los lectores de pantalla leen distinto un input con casillas superpuestas] → La descripción `digit-count` ("3 de 6 dígitos") y un label claro; verificación manual con VoiceOver o NVDA, registrada en el PR.
- [Calcular "hoy" depende del reloj y de la zona] → Reloj inyectable y zona explícita en las pruebas.
- [Las filas no seleccionables no tienen una sola frase explícita] → Orden de lectura cuidado y prueba con el árbol de accesibilidad; las seleccionables sí usan `aria-label` compuesto.
- [Tres componentes más un módulo de fechas en un fin de semana es ambicioso] → Orden por riesgo: `date-format` → `fin-otp-input` → `fin-transaction-list` → `fin-stepper`; si falta tiempo, el modo `selectable` de la lista y el resumen móvil del stepper pasan a un cambio posterior.

## Migration Plan

Sin migración. Rollback: revertir el merge de `feature/add-flow-components`. Las props, eventos y claves i18n de las specs se consideran API pública estable para cells-wallet. La opción `signDisplay` es aditiva y no altera el comportamiento previo de `formatMoney`.

## Open Questions

- Iconos exactos de ingreso/egreso y estilo del esqueleto: se deciden al hacer las stories sin afectar specs ni tareas.
