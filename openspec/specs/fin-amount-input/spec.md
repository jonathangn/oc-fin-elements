# fin-amount-input Specification

## Purpose
Permitir escribir y validar montos de dinero con formato legible, valor numérico exacto y errores claros, para flujos como la transferencia.

## Requirements

### Requirement: API pública de fin-amount-input
`<fin-amount-input>` SHALL extender `fin-input` y exponer, además de sus propiedades de campo, `currency`, `locale`, `min`, `max` y `value` (cadena decimal sin formato), la propiedad de solo lectura `valueAsNumber`, los slots `label`, `hint`, `error`, y las CSS parts `label`, `input`, `hint`, `error` y `currency`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza `<fin-amount-input label="Monto">`
- **THEN** usa la moneda y el locale por defecto y muestra el campo vacío con el label asociado

### Requirement: Formato mientras se escribe
El campo SHALL mostrar el valor con separadores de miles según el locale mientras la persona escribe, y `value` MUST conservar la cadena decimal sin formato.

#### Scenario: Escritura con miles
- **GIVEN** locale `es-CO` y moneda COP
- **WHEN** la persona escribe "1250000"
- **THEN** el campo muestra "1.250.000" y `value` es "1250000"

#### Scenario: Posición del cursor
- **WHEN** se inserta un dígito en medio de un monto ya formateado
- **THEN** el cursor permanece junto al dígito insertado tras reformatear

### Requirement: Caracteres permitidos
El campo SHALL aceptar solo dígitos y el separador decimal del locale (si la moneda tiene decimales), ignorar el resto, y limitar los decimales a los de la moneda.

#### Scenario: Letras ignoradas
- **WHEN** la persona escribe "12a3"
- **THEN** el campo muestra "123"

#### Scenario: Decimales de más
- **GIVEN** moneda USD y locale `en-US`
- **WHEN** la persona escribe "10.555"
- **THEN** el campo conserva solo dos decimales

#### Scenario: Pegar texto con símbolo
- **WHEN** la persona pega "$ 1.250.000" en un campo `es-CO`
- **THEN** el valor es "1250000"

### Requirement: Símbolo de moneda y descripción accesible
El campo SHALL mostrar el símbolo o código de moneda como prefijo visual y SHALL exponer a tecnologías de asistencia el nombre de la moneda (por ejemplo "peso colombiano") como parte de su descripción.

#### Scenario: Moneda anunciada
- **WHEN** un lector de pantalla enfoca el campo con moneda COP y locale `es-CO`
- **THEN** la descripción accesible incluye el nombre de la moneda

### Requirement: Validación de monto
El campo SHALL validar que el monto esté presente cuando `required`, sea mayor que cero y respete `min` y `max`, mostrando mensajes traducidos con los límites formateados, y un `error` asignado por el consumidor MUST tener prioridad.

#### Scenario: Monto sobre el máximo
- **GIVEN** `max="500000"` y moneda COP
- **WHEN** la persona escribe 600000 y sale del campo
- **THEN** se muestra el error `fin-amount-input.error-max` con el máximo formateado
- **AND** `checkValidity()` devuelve `false`

#### Scenario: Monto cero
- **WHEN** la persona escribe 0 y sale del campo
- **THEN** se muestra el error `fin-amount-input.error-positive`

#### Scenario: Campo requerido vacío
- **GIVEN** `required`
- **WHEN** la persona sale del campo sin valor
- **THEN** se muestra el error `fin-amount-input.error-required`

#### Scenario: Error del consumidor
- **GIVEN** un `error` asignado por la aplicación
- **WHEN** se evalúa la validación interna
- **THEN** se muestra el error de la aplicación y no el interno

#### Scenario: Corrección
- **WHEN** la persona corrige el monto a un valor válido
- **THEN** el error interno desaparece

### Requirement: Eventos con valor numérico
El campo SHALL emitir `fin-input` y `fin-change` con `detail.value` (cadena sin formato) y `detail.numericValue` (número o `null` si está vacío o es inválido).

#### Scenario: Evento al escribir
- **WHEN** la persona escribe "1250"
- **THEN** `fin-input` se emite con `detail.value` "1250" y `detail.numericValue` 1250

### Requirement: Cambio de locale o moneda en caliente
Si cambian `locale` o `currency` con un valor presente, el campo SHALL reformatear el texto mostrado sin alterar `value`.

#### Scenario: Cambio de moneda
- **GIVEN** un campo con valor "1250"
- **WHEN** `currency` cambia de COP a USD
- **THEN** el texto se reformatea con las reglas de USD y `value` sigue siendo "1250"

### Requirement: Teclado móvil y autocompletado
El campo SHALL pedir teclado numérico (`inputmode="decimal"` o `"numeric"` según la moneda) y desactivar el autocompletado del navegador.

#### Scenario: Atributos del control
- **WHEN** la moneda es COP
- **THEN** el control interno tiene `inputmode="numeric"` y `autocomplete="off"`

### Requirement: Mensajes i18n del campo de monto
El campo SHALL definir en `es` y `en` las claves `fin-amount-input.error-required`, `fin-amount-input.error-positive`, `fin-amount-input.error-min` (con `{min}`), `fin-amount-input.error-max` (con `{max}`) y `fin-amount-input.invalid`.

#### Scenario: Error en inglés
- **GIVEN** idioma `en` y `max` definido
- **WHEN** el monto supera el máximo
- **THEN** el mensaje está en inglés y muestra el máximo formateado

### Requirement: Participación en formularios
El campo SHALL incluir `value` (cadena sin formato) en `FormData` bajo su `name` y restablecerse con `form.reset()`.

#### Scenario: Envío del formulario
- **GIVEN** un campo `name="amount"` con texto "1.250.000"
- **WHEN** se construye `FormData(form)`
- **THEN** contiene `amount=1250000`
