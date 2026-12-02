# fin-select Specification

## Purpose
Ofrecer un selector accesible basado en el `<select>` nativo, para elegir una opción en formularios con el mismo label, hint y error que el resto de campos.

## Requirements

### Requirement: API pública de fin-select
`<fin-select>` SHALL exponer las propiedades de campo (`label`, `hint`, `error`, `required`, `disabled`, `name`, `value`), la propiedad `options` (lista de `{ value, label, disabled? }`) y `placeholder`; los slots `label`, `hint`, `error` y `default` (para `<option>` y `<optgroup>`); y las CSS parts `label`, `select`, `hint` y `error`.

#### Scenario: Opciones por propiedad
- **WHEN** se asigna `options` con tres elementos
- **THEN** el `<select>` interno contiene tres `<option>` con sus etiquetas

#### Scenario: Opciones por slot
- **WHEN** se proveen `<option>` como contenido del componente
- **THEN** el `<select>` interno los muestra

### Requirement: Elemento nativo
El selector SHALL usar un `<select>` nativo dentro del Shadow DOM para conservar teclado, lectores de pantalla y selector del sistema en móviles.

#### Scenario: Navegación por teclado
- **WHEN** la persona enfoca el selector y usa las flechas
- **THEN** cambia la opción seleccionada sin código adicional

### Requirement: Valor y eventos
El selector SHALL reflejar la opción elegida en `value`, emitir `fin-input` y `fin-change` con `detail.value`, y respetar el valor inicial.

#### Scenario: Elegir una opción
- **WHEN** la persona elige la opción con valor "savings"
- **THEN** `value` es "savings" y se emite `fin-change` con `detail.value` "savings"

### Requirement: Placeholder
Con `placeholder` el selector SHALL mostrar una primera opción deshabilitada sin valor que se muestre mientras no haya selección, y un campo `required` sin selección MUST ser inválido.

#### Scenario: Sin selección
- **GIVEN** un selector `required` con `placeholder` y sin selección
- **WHEN** se llama `checkValidity()`
- **THEN** devuelve `false`

### Requirement: Opciones deshabilitadas
Las opciones con `disabled` SHALL mostrarse pero no ser seleccionables.

#### Scenario: Opción deshabilitada
- **WHEN** una opción tiene `disabled: true`
- **THEN** no puede elegirse con teclado ni puntero

### Requirement: Mensajes i18n del selector
El selector SHALL definir en `es` y `en` la clave `fin-select.placeholder` usada cuando se activa `placeholder` sin texto propio.

#### Scenario: Placeholder por defecto
- **WHEN** `placeholder` está presente y vacío con idioma `en`
- **THEN** la primera opción muestra el texto por defecto en inglés
