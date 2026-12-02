# Tasks

## 1. Formato monetario (money-format)

- [x] 1.1 Crear rama `feature/add-core-components` desde `develop` (con `add-foundation` integrado) e implementar `src/core/format/money.js` con `setFormatDefaults`, `getFormatConfig` y `formatMoney` (Intl cacheado, es-CO/COP, decimales según moneda, respaldo ante locale o moneda inválidos con advertencia); verificar con pruebas de formato por defecto, configuración global, propiedad prioritaria y moneda "XXXX"
- [x] 1.2 Implementar `parseMoney` (símbolo, espacios, NBSP, separadores del locale, rechazo de letras, negativos y valores sobre el entero seguro) devolviendo cadena decimal normalizada o resultado inválido; verificar con pruebas de "$ 1.250.000", "12a3", "-500" y monto excesivo en `es-CO` y `en-US`
- [x] 1.3 Implementar `maskAccountNumber` (últimos cuatro dígitos, número corto, sin dígitos ocultos); verificar con pruebas de número largo y corto, y de que el resultado no contiene los dígitos ocultos
- [x] 1.4 Documentar el módulo en `docs/money-format.md` (configuración global, reglas de interpretación y ambigüedad al pegar); verificar que los ejemplos corren tal como están escritos

## 2. fin-amount-input

- [x] 2.1 Implementar `fin-amount-input` extendiendo `FinInput` con `currency`, `locale`, `min`, `max`, prefijo de moneda y atributos de teclado (`inputmode`, `autocomplete="off"`); verificar con pruebas de render por defecto y atributos del control interno
- [x] 2.2 Implementar formato mientras se escribe con `formatValue`/`parseValue`, filtrado de caracteres y límite de decimales; verificar con pruebas de escritura "1250000" → "1.250.000", letras ignoradas, decimales de USD y pegado con símbolo
- [x] 2.3 Implementar restauración del cursor por conteo de caracteres significativos; verificar con pruebas de inserción en medio, borrado con Backspace y Supr, y selección de rango
- [x] 2.4 Implementar validación con `setValidity` (requerido, mayor que cero, `min`, `max`), mensajes traducidos tras `blur` y prioridad del `error` del consumidor, con claves `fin-amount-input.*` en `es` y `en`; verificar con pruebas de cada error, corrección, idioma `en` y paridad de `locales.json`
- [x] 2.5 Implementar eventos `fin-input`/`fin-change` con `value` y `numericValue`, `valueAsNumber`, reformateo al cambiar `locale` o `currency`, y participación en `FormData`/`reset`; verificar con pruebas de cada comportamiento
- [x] 2.6 Añadir la descripción accesible de la moneda con `Intl.DisplayNames` y respaldo al código; verificar con una prueba del texto en `aria-describedby` y axe sin violaciones en tema claro y oscuro
- [x] 2.7 Story `fin-amount-input.stories.js` (COP, USD, min/max, hint, error, deshabilitado, tema oscuro, idioma) con JSDoc de API pública; verificar `pnpm run build-storybook`

## 3. fin-account-card

- [x] 3.1 Implementar `fin-account-card` con `name`, `type`, número enmascarado, saldo oculto por defecto, etiquetas por tipo (`fin-account-card.*` en `es` y `en`) y partes CSS; verificar con pruebas de render por defecto, de que el DOM no contiene el número completo ni el saldo oculto, y de etiquetas por tipo en ambos idiomas
- [x] 3.2 Implementar el botón mostrar/ocultar con `aria-pressed`, evento `fin-visibility-change`, región `aria-live` acotada y formato del saldo (incluido negativo con signo); verificar con pruebas de revelar, ocultar, anuncio y saldo negativo
- [x] 3.3 Implementar el re-enmascarado automático (`reveal-timeout`, `visibilitychange`, desconexión) con temporizadores simulados; verificar con pruebas de 5 s agotados, pestaña oculta, `reveal-timeout="0"` y reinserción en el DOM sin temporizadores activos
- [x] 3.4 Implementar el modo `selectable` con botón extendido, `aria-pressed`, `fin-selected-change` y selección controlada, sin controles anidados; verificar con pruebas de teclado, de revelar sin seleccionar y de asignar `selected` por propiedad
- [x] 3.5 Implementar `loading` (esqueleto, `aria-busy`, controles inactivos) y nombre accesible resumido sin revelar el saldo oculto; verificar con pruebas de ambos estados y del texto anunciado
- [x] 3.6 Estilos con tokens semánticos, foco visible y responsive móvil; verificar con prueba de contraste en estados oculto, visible y seleccionado en ambos temas, y axe sin violaciones
- [x] 3.7 Story `fin-account-card.stories.js` (tipos, saldo oculto/visible/negativo, seleccionable con patrón de exclusividad del consumidor, carga, tema oscuro, idioma) con JSDoc de API pública; verificar `pnpm run build-storybook`

## 4. Integración

- [x] 4.1 Registrar ambos componentes en `src/index.js` y como exports por componente, y regenerar `locales.json`; verificar con una prueba que importa el punto de entrada y comprueba `customElements.get` de los dos tags y con la prueba de paridad de claves
- [x] 4.2 Actualizar `README.md` y `docs/open-cells.md` con el uso de ambos componentes (ejemplo de página que enlaza canales con `max`/`balance`); verificar que los ejemplos funcionan en `examples/index.html`
- [x] 4.3 Revisión manual en Safari iOS y Chrome Android (cursor, teclado numérico, pegado) y registro del resultado en el PR; verificar que no queda ningún caso abierto o que se documenta como limitación conocida
- [x] 4.4 Verificación final: ejecutar `pnpm run lint`, `pnpm run format:check`, `pnpm test`, `pnpm run build` y `pnpm run build-storybook`; verificar que todo termina en verde localmente y en GitHub Actions

## Workflow follow-up

- Resumir lo entregado y las pruebas que lo cubren antes de archivar el cambio.
- Archivar `setup-library-tooling` y `add-foundation` antes que este cambio.
