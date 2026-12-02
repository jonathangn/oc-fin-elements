# fin-input Specification

## Purpose
Ofrecer un campo de texto accesible que sirva de base para los campos financieros (`fin-amount-input`, `fin-otp-input`) y para formularios en general.

## Requirements

### Requirement: API pública de fin-input
`<fin-input>` SHALL exponer, además de las propiedades de campo (`label`, `hint`, `error`, `required`, `disabled`, `readonly`, `name`, `value`), las propiedades `type` ("text", "email", "tel", "password", "search"), `placeholder`, `autocomplete`, `inputmode`, `maxlength` y `pattern`; los slots `label`, `hint`, `error`, `prefix` y `suffix`; y las CSS parts `label`, `input`, `hint` y `error`.

#### Scenario: Tipo por defecto
- **WHEN** se renderiza `<fin-input label="Nombre">`
- **THEN** el control interno es un `<input type="text">` con el label asociado

### Requirement: Valor y atributos nativos
El campo SHALL reflejar `value` hacia el `<input>` nativo y propagar `autocomplete`, `inputmode`, `maxlength`, `pattern` y `placeholder`.

#### Scenario: Teclado móvil
- **WHEN** `inputmode="numeric"`
- **THEN** el `<input>` interno tiene `inputmode="numeric"`

### Requirement: Validación nativa
El campo SHALL reportar `required`, `maxlength` y `pattern` mediante la validez del formulario, sin mostrar error por sí solo hasta que el consumidor asigne `error` o el usuario salga del campo con un valor inválido.

#### Scenario: Valor que no cumple el patrón
- **GIVEN** un campo con `pattern="[0-9]+"` y valor "abc"
- **WHEN** se llama `checkValidity()`
- **THEN** devuelve `false`

### Requirement: Contraseña con mostrar/ocultar
Con `type="password"` el campo SHALL ocultar el valor por defecto y ofrecer un botón accesible para mostrarlo u ocultarlo, con `aria-pressed` y texto traducido (`fin-input.show-password`, `fin-input.hide-password`).

#### Scenario: Mostrar contraseña
- **GIVEN** un campo password con valor
- **WHEN** la persona activa el botón de mostrar
- **THEN** el `<input>` pasa a tipo texto y el botón tiene `aria-pressed="true"`

#### Scenario: Re-ocultar al salir
- **GIVEN** la contraseña visible
- **WHEN** el campo pierde el foco
- **THEN** vuelve a ocultarse

### Requirement: Extensible por componentes de dominio
La clase del campo SHALL poder extenderse para formatear y parsear el valor mostrado sin duplicar label, hint, error ni validación, y la API de extensión MUST documentarse en JSDoc y en su story.

#### Scenario: Subclase con formato
- **GIVEN** un elemento que extiende el campo y define cómo formatear el valor
- **WHEN** la persona escribe
- **THEN** el valor mostrado usa el formato y `value` conserva el valor sin formato

### Requirement: Mensajes i18n del campo
El campo SHALL definir en `es` y `en` las claves `fin-input.show-password`, `fin-input.hide-password` y `fin-input.required` (indicador accesible de obligatorio).

#### Scenario: Indicador de obligatorio en inglés
- **WHEN** el idioma es `en` y el campo es `required`
- **THEN** el indicador de obligatorio usa el texto en inglés
