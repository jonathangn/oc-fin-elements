## Why

Las pantallas críticas del wallet (paso 1 de la transferencia y el dashboard de cuentas) necesitan dos componentes que ninguna librería genérica resuelve bien: un campo de monto con formato monetario y validación, y una tarjeta de cuenta que enmascara por defecto número y saldo. Son el núcleo del valor de dominio de fin-elements, y se construyen sobre la base de `add-foundation`.

## What Changes

- Utilidades de formato monetario con `Intl` (es-CO / COP por defecto, configurables global y por componente): formatear, interpretar texto pegado o escrito y enmascarar números de cuenta.
- `fin-amount-input`: campo de monto que extiende `fin-input`, formatea mientras se escribe, valida mínimo, máximo y vacío con mensajes traducidos y expone el valor numérico sin formato.
- `fin-account-card`: tarjeta de cuenta con número y saldo enmascarados por defecto, botón para mostrar/ocultar saldo con re-enmascarado automático, modo seleccionable y estado de carga.
- Stories con variantes de error, hint, tema oscuro e idioma, y pruebas con comprobación de accesibilidad.

## Capabilities

### New Capabilities
- `money-format`: formato, interpretación y configuración de montos con `Intl` y enmascarado de números de cuenta.
- `fin-amount-input`: campo de monto accesible con validación y valor numérico.
- `fin-account-card`: tarjeta de cuenta con datos sensibles enmascarados.

### Modified Capabilities
<!-- Ninguna: las specs de `add-foundation` aún no están archivadas; este cambio solo usa su API (FinInput, FinMessages, form-field). -->

## Impact

- Código nuevo en `src/core/format/` y `src/components/fin-{amount-input,account-card}/`; `src/index.js` los registra y `locales.json` se regenera con sus claves.
- Sin dependencias de runtime nuevas; solo `Intl` del navegador.
- Depende de `add-foundation` (ganchos `formatValue`/`parseValue` de `fin-input`, `FinMessages`, base de campos, `fin-button` y tokens).
- Consumido por cells-wallet: paso de monto de la transferencia y dashboard de cuentas.
- Requisitos de la oferta cubiertos: Web Components, ES6, Sass (tokens), testing unitario, accesibilidad.

## Fuera de alcance

- Conversión de divisas, tasas de cambio y montos en más de una moneda a la vez.
- Selector de moneda y validación contra saldos reales: el consumidor entrega `max` o saldo.
- Grupo de tarjetas con selección exclusiva y navegación por flechas (lo resuelve la página consumidora).
- Detalle de movimientos dentro de la tarjeta; eso es `fin-transaction-list` (`add-flow-components`).
- Tarjetas de crédito con cupo, fecha de corte o pago mínimo; la tarjeta solo cambia etiquetas según el tipo.
