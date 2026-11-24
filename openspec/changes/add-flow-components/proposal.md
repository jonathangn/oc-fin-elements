## Why

Los flujos críticos de cells-wallet (login con OTP, listado de movimientos y transferencia en 3 pasos) necesitan tres componentes que completan el MVP de fin-elements: una lista de movimientos con estados de carga, vacío y error, un campo de código OTP que funcione con autocompletado de SMS, y un indicador de pasos accesible. Se construyen sobre `add-foundation` y `add-core-components`.

## What Changes

- Utilidades de formato de fecha con `Intl` (fechas de calendario sin desfase de zona horaria, "hoy"/"ayer", etiquetas de grupo por día).
- `fin-transaction-list`: movimientos agrupados por día con monto firmado, estado (completado, pendiente, fallido), selección opcional y estados de carga, vacío y error con reintento.
- `fin-otp-input`: campo de código de una sola entrada nativa con casillas visuales, pegado, autocompletado de SMS, evento `fin-complete` y método `clear()`.
- `fin-stepper`: indicador de pasos controlado por el consumidor, navegación hacia pasos completados, versión compacta en móvil y anuncio accesible del paso actual.
- Stories con variantes de error, hint, tema oscuro e idioma, y pruebas con comprobación de accesibilidad.

## Capabilities

### New Capabilities
- `date-format`: formato y agrupación de fechas con `Intl` sin desfase de zona horaria.
- `fin-transaction-list`: lista de movimientos con estados y selección.
- `fin-otp-input`: campo de código de un solo uso accesible y compatible con autocompletado.
- `fin-stepper`: indicador de progreso por pasos con navegación hacia atrás.

### Modified Capabilities
<!-- Ninguna: las specs de los cambios previos aún no están archivadas; este cambio solo usa su API. -->

## Impact

- Código nuevo en `src/core/format/date.js` y `src/components/fin-{transaction-list,otp-input,stepper}/`; `src/index.js` los registra y `locales.json` se regenera con sus claves.
- Sin dependencias de runtime nuevas; solo `Intl` del navegador.
- Depende de `add-foundation` (`FinFieldMixin`, `FinMessages`, `fin-alert`, `fin-button`, tokens) y de `add-core-components` (`money-format`).
- Consumido por cells-wallet: login (`fin-otp-input`), dashboard y detalle de cuenta (`fin-transaction-list`) y transferencia (`fin-stepper`).
- Requisitos de la oferta cubiertos: Web Components, ES6, Sass (tokens), testing unitario, accesibilidad, base para escenarios BDD.

## Fuera de alcance

- Paginación, scroll infinito, virtualización, búsqueda y filtros de movimientos (el consumidor entrega la lista ya ordenada y filtrada).
- Detalle completo de un movimiento: la lista solo emite el evento de selección.
- Reenvío de código OTP, cuenta regresiva y verificación del código (lo resuelve la página consumidora).
- OTP alfanumérico y longitudes fuera de 4 a 8 caracteres.
- Stepper vertical, pasos con subpasos o validación por paso.
- Componentes opcionales: badge, toggle, textarea, checkbox, radio y chip.
