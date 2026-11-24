# Design

## Context

Se apoya en `add-foundation`: `FinInput` (con ganchos `formatValue`/`parseValue`), `FinFieldMixin`, `FinMessages` (parámetros y plurales), `fin-button` y los tokens semánticos con tema claro/oscuro. Los consumidores son dos pantallas de cells-wallet: el paso de monto de la transferencia y el dashboard de cuentas. Motivación y alcance: ver `proposal.md`; requisitos: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que formatear, interpretar y validar montos viva en un solo módulo reutilizable por `fin-transaction-list` y los componentes siguientes.
- Que los datos sensibles de la tarjeta no estén en el DOM mientras están ocultos.

**Non-Goals:**
- Aritmética monetaria completa (sumas, conversiones) o soporte multimoneda simultáneo.
- Resolver la selección exclusiva entre varias tarjetas.

## Decisions

**Estructura**
```
src/core/format/money.js     # setFormatDefaults, getFormatConfig, formatMoney, parseMoney, maskAccountNumber
src/components/fin-amount-input/
src/components/fin-account-card/
```

1. **Un módulo `money.js` basado en `Intl.NumberFormat`.** Separadores, símbolo y decimales se derivan con `formatToParts` y `resolvedOptions` del par locale/moneda, sin tablas propias. Las instancias de `Intl.NumberFormat` se cachean por par locale/moneda. Alternativa descartada: librerías de moneda (dependencia de runtime).
2. **Valor como cadena decimal normalizada** (`"1250000.5"`), convertida a número solo para comparar con `min`/`max` y emitir `numericValue`. Se rechaza todo lo que exceda `Number.MAX_SAFE_INTEGER`. Alternativa: `BigInt` escalado por los decimales de la moneda; se descarta por complejidad que el MVP no necesita (montos de personas, no contabilidad).
3. **Interpretación por locale, sin heurísticas.** `parseMoney` elimina símbolo, espacios (incluidos NBSP) y separador de miles del locale y acepta solo el separador decimal del locale. Pegar "1,250.50" en `es-CO` es inválido; se documenta, en vez de adivinar el formato.
4. **`fin-amount-input` extiende `FinInput`** implementando `formatValue`/`parseValue`. El campo reformatea en cada `input` y restaura el cursor contando los caracteres significativos (dígitos y separador decimal) a la izquierda de la posición, no la posición absoluta. Alternativa: interceptar `beforeinput`, descartada por soporte desigual en móviles y teclados con IME.
5. **Validación con `setValidity` de `ElementInternals`:** `valueMissing`, `rangeUnderflow`, `rangeOverflow` y `customError` (monto cero o ilegible). El mensaje interno se muestra tras `blur` o `reportValidity()`, nunca mientras se escribe por primera vez; un `error` del consumidor siempre tiene prioridad. Los mensajes pasan los límites ya formateados como parámetros (`{max}`, `{min}`).
6. **Descripción de la moneda con `Intl.DisplayNames`** (`type: 'currency'`), con respaldo al código ISO si el navegador no lo soporta. Se añade como texto visualmente oculto referenciado por `aria-describedby`, junto al hint.
7. **Locale de formato independiente del idioma de los mensajes.** Por requisito del proyecto el formato usa `es-CO`/COP aunque la interfaz esté en `en`; se cambia con `setFormatDefaults` o por propiedad.
8. **`fin-account-card` renderiza solo la máscara.** El número completo y el saldo oculto nunca se escriben en el DOM; viven únicamente en las propiedades. Al revelar se formatea el saldo en el render. Esto protege contra capturas del DOM, extensiones y lectores de pantalla.
9. **Patrón de botón extendido para el modo seleccionable.** El control de selección es un `<button>` cuyo `::after` cubre la tarjeta (con `aria-pressed`) y el botón de saldo se coloca por encima con mayor `z-index`; así no hay controles interactivos anidados. Sin `selectable`, la tarjeta es un `role="group"` con nombre accesible compuesto.
10. **Re-enmascarado con temporizador y `visibilitychange`.** Un `setTimeout` se reinicia al revelar (`reveal-timeout`, 30 s por defecto, 0 desactiva); un único listener de `visibilitychange` se registra en `connectedCallback` y se elimina en `disconnectedCallback`, donde además se cancela el temporizador y se oculta el saldo sin emitir evento (un evento desde un nodo desconectado no llega a nadie).
11. **Selección controlada.** `selected` es una propiedad reflejada que el consumidor controla; la tarjeta emite `fin-selected-change` solo ante acción del usuario. La exclusividad entre tarjetas y la navegación por flechas las resuelve la página (documentado en la story). Se evita el nombre `fin-select` para el evento porque coincide con el tag del selector.
12. **Anuncios accesibles acotados.** La región `aria-live` solo comunica los cambios de visibilidad iniciados por la persona ("Saldo mostrado"/"Saldo oculto"), no el re-enmascarado automático ni las actualizaciones del saldo.

## Risks / Trade-offs

- [Restaurar el cursor tras reformatear falla en IME o autocorrección móvil] → Cubrir con pruebas de inserción, borrado y pegado; verificar a mano en Safari iOS y Chrome Android antes de archivar, porque CI solo corre Chromium.
- [Ambigüedad de separadores al pegar] → Interpretar solo con las reglas del locale y mostrar el error `fin-amount-input.invalid`; documentado.
- [Los datos viven en propiedades JS aunque no estén en el DOM] → Aceptable para un portafolio con datos ficticios; se anota que la protección real de datos es responsabilidad del backend y del consumidor.
- [`Intl.DisplayNames` no existe en navegadores antiguos] → Respaldo al código ISO.
- [Plazo: dos componentes con comportamientos finos en un fin de semana] → Orden por dependencia (money → amount-input → account-card); si falta tiempo, el modo `selectable` de la tarjeta pasa a `add-flow-components`.

## Migration Plan

Sin migración. Rollback: revertir el merge de `feature/add-core-components`. Las props, eventos y claves i18n listadas en las specs se consideran API pública estable para cells-wallet.

## Open Questions

- Estilo visual de la tarjeta (degradado, iconos por tipo de cuenta): se decide al hacer la story sin afectar specs ni tareas.
