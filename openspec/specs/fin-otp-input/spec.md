# fin-otp-input Specification

## Purpose
Permitir escribir o pegar un código de un solo uso con casillas visuales claras, compatible con el autocompletado de SMS y anunciado como un único campo por tecnologías de asistencia.

## Requirements

### Requirement: API pública de fin-otp-input
`<fin-otp-input>` SHALL exponer las propiedades de campo (`label`, `hint`, `error`, `required`, `disabled`, `name`, `value`) y las propiedades `length` (4 a 8; 6 por defecto) y `masked`; los métodos `focus()` y `clear()`; los slots `label`, `hint` y `error`; las CSS parts `label`, `boxes`, `box`, `hint` y `error`; y los eventos `fin-input`, `fin-change` y `fin-complete`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza `<fin-otp-input label="Código">`
- **THEN** muestra 6 casillas vacías, sin enmascarar y con el label asociado

### Requirement: Un único control de entrada
El campo SHALL usar un solo `<input>` nativo con `autocomplete="one-time-code"`, `inputmode="numeric"` y `maxlength` igual a `length`, y las casillas SHALL ser una representación visual del valor, de modo que se anuncie como un único campo.

#### Scenario: Estructura accesible
- **WHEN** un lector de pantalla recorre el campo
- **THEN** encuentra un único campo editable con el label provisto y las casillas no se anuncian como campos separados

### Requirement: Solo dígitos
El campo SHALL aceptar únicamente dígitos, ignorar los demás caracteres y limitar el valor a `length`.

#### Scenario: Caracteres no numéricos
- **WHEN** la persona escribe "12ab34"
- **THEN** el valor es "1234"

#### Scenario: Exceso de dígitos
- **GIVEN** `length="6"`
- **WHEN** la persona escribe "1234567"
- **THEN** el valor es "123456"

### Requirement: Casilla activa
El campo SHALL resaltar la casilla donde se escribirá el siguiente dígito (o la última si está completo) con el anillo de foco de los tokens, y mostrar todas las casillas sin resaltar cuando no tiene el foco.

#### Scenario: Escritura progresiva
- **GIVEN** el campo con foco y vacío
- **WHEN** la persona escribe "12"
- **THEN** las dos primeras casillas muestran "1" y "2" y la tercera está resaltada

### Requirement: Pegado y autocompletado
Pegar un código o recibirlo del autocompletado de SMS SHALL rellenar las casillas con los dígitos válidos del texto (descartando espacios y guiones) hasta `length`.

#### Scenario: Pegar con separadores
- **WHEN** la persona pega "123 456"
- **THEN** el valor es "123456" y todas las casillas se rellenan

#### Scenario: Pegar texto con ruido
- **WHEN** la persona pega "Tu código es 482913"
- **THEN** el valor es "482913"

### Requirement: Borrado y navegación
Backspace SHALL borrar el último dígito, y las flechas, Inicio y Fin SHALL mover la posición de edición dentro del valor.

#### Scenario: Borrar
- **GIVEN** el valor "123"
- **WHEN** la persona pulsa Backspace
- **THEN** el valor es "12"

### Requirement: Evento de código completo
Cuando el valor alcanza `length` dígitos, el campo SHALL emitir `fin-complete` con `detail.value` una sola vez por cambio, y MUST NOT emitirlo si el valor vuelve a ser incompleto hasta completarse de nuevo.

#### Scenario: Completar el código
- **GIVEN** `length="6"` y el valor "12345"
- **WHEN** la persona escribe "6"
- **THEN** se emite `fin-complete` con `detail.value` "123456"

#### Scenario: Código incompleto
- **WHEN** el valor tiene menos de `length` dígitos
- **THEN** no se emite `fin-complete`

### Requirement: Valor enmascarado
Con `masked` las casillas SHALL mostrar puntos en lugar de los dígitos, y el control interno MUST usar un tipo que oculte el valor, sin exponer los dígitos en el DOM visible ni en el árbol de accesibilidad.

#### Scenario: Casillas enmascaradas
- **GIVEN** `masked` y el valor "123456"
- **WHEN** se renderiza el campo
- **THEN** cada casilla muestra un punto y el DOM visible no contiene los dígitos

### Requirement: Error y hint
El campo SHALL mostrar hint y error según la base de campos, resaltar las casillas en estado de error con borde y icono además del color, y SHALL ofrecer el método `clear()` que vacía el valor, quita el estado de error propio y devuelve el foco al campo.

#### Scenario: Código rechazado
- **GIVEN** un campo completo
- **WHEN** el consumidor asigna `error="Código incorrecto"` y llama a `clear()`
- **THEN** las casillas están vacías y el foco está en el campo
- **AND** el mensaje de error se anuncia

### Requirement: Validación de longitud
El campo SHALL ser inválido (`checkValidity()` falso) mientras tenga menos de `length` dígitos y esté `required`, y SHALL mostrar tras `blur` el mensaje `fin-otp-input.error-incomplete` con `{length}`, salvo que el consumidor haya asignado `error`.

#### Scenario: Código incompleto al salir
- **GIVEN** `required` y el valor "123"
- **WHEN** el campo pierde el foco
- **THEN** se muestra el error de código incompleto con la longitud esperada

### Requirement: Participación en formularios
El campo SHALL incluir su valor en `FormData` bajo `name` y restablecerse con `form.reset()`.

#### Scenario: Envío del formulario
- **GIVEN** un campo `name="otp"` con el valor "482913"
- **WHEN** se construye `FormData(form)`
- **THEN** contiene `otp=482913`

### Requirement: Foco y deshabilitado
`focus()` SHALL enfocar el control interno, y con `disabled` el campo MUST NOT recibir foco ni emitir eventos de valor.

#### Scenario: Campo deshabilitado
- **WHEN** `disabled` está activo
- **THEN** las casillas se muestran atenuadas y no se puede escribir

### Requirement: Apariencia tematizable y accesible
El campo SHALL usar solo tokens semánticos, cumplir contraste AA en tema claro y oscuro, conservar un objetivo táctil de al menos 44 px por casilla en móvil y respetar `prefers-reduced-motion`.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderizan casillas vacías, activas, completas y en error
- **THEN** los bordes y textos cumplen contraste de al menos 3:1 y 4.5:1 respectivamente

### Requirement: Mensajes i18n del campo OTP
El campo SHALL definir en `es` y `en` las claves `fin-otp-input.error-incomplete` (con `{length}`) y `fin-otp-input.digit-count` (con `{count}` y `{length}`), esta última usada como descripción accesible del progreso.

#### Scenario: Descripción en inglés
- **GIVEN** idioma `en`, `length="6"` y el valor "123"
- **WHEN** se enfoca el campo
- **THEN** la descripción accesible indica 3 de 6 dígitos en inglés
