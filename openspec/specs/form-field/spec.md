# form-field Specification

## Purpose
Dar a todos los controles de formulario de fin-elements el mismo comportamiento de label, hint, error, estados y participación en formularios nativos, con accesibilidad resuelta una sola vez.

## Requirements

### Requirement: Label asociado al control
Todo control SHALL mostrar un label recibido por la propiedad `label` o el slot `label`, asociado programáticamente al control interno, y MUST mostrar un indicador visual y `aria-required` cuando `required` está activo.

#### Scenario: Nombre accesible
- **WHEN** un control se renderiza con `label="Correo"`
- **THEN** el control interno expone "Correo" como nombre accesible

#### Scenario: Campo requerido
- **WHEN** `required` está activo
- **THEN** el control interno tiene `aria-required="true"` y el label muestra el indicador de obligatorio

### Requirement: Hint
El control SHALL mostrar un texto de ayuda recibido por `hint` o por el slot `hint`, y MUST asociarlo al control con `aria-describedby`.

#### Scenario: Hint visible
- **WHEN** se define `hint="Usa tu correo personal"` y no hay error
- **THEN** el texto se muestra bajo el control y su id está en `aria-describedby`

### Requirement: Error
El control SHALL mostrar un mensaje de error recibido por `error` o por el slot `error` en lugar del hint, marcar el control interno con `aria-invalid="true"`, asociarlo con `aria-describedby` y anunciarlo a tecnologías de asistencia sin mover el foco.

#### Scenario: Aparece un error
- **GIVEN** un control con hint y sin error
- **WHEN** se asigna `error="Correo no válido"`
- **THEN** el hint se reemplaza por el error, el control interno tiene `aria-invalid="true"` y el error es anunciado en una región `aria-live="polite"`

#### Scenario: Desaparece el error
- **WHEN** se vacía `error`
- **THEN** vuelve a mostrarse el hint y `aria-invalid` se retira

### Requirement: Error no depende solo del color
El estado de error SHALL distinguirse con un icono o texto además del color, en tema claro y oscuro.

#### Scenario: Estado de error visible sin color
- **WHEN** el control tiene `error`
- **THEN** el mensaje se muestra con un icono y el borde cambia de grosor o estilo además del color

### Requirement: Estados deshabilitado y solo lectura
El control SHALL soportar `disabled` y `readonly`: deshabilitado no recibe foco ni envía su valor ni emite eventos de cambio; solo lectura recibe foco, envía su valor y no permite edición.

#### Scenario: Control deshabilitado
- **WHEN** `disabled` está activo
- **THEN** el control interno está deshabilitado y su valor no se incluye al enviar el formulario

### Requirement: Participación en formularios nativos
El control SHALL participar en un `<form>` ancestro con `name` y `value`: incluir su valor en `FormData`, restablecerse con `form.reset()` y reportar validez mediante `checkValidity()`.

#### Scenario: Envío con FormData
- **GIVEN** un formulario con un control `name="email"` cuyo valor es "a@b.co"
- **WHEN** se construye `FormData(form)`
- **THEN** contiene `email=a@b.co`

#### Scenario: Reset del formulario
- **WHEN** se llama `form.reset()`
- **THEN** el control recupera su valor inicial y limpia su estado de error propio

#### Scenario: Campo requerido vacío
- **GIVEN** un control `required` sin valor
- **WHEN** se llama `checkValidity()`
- **THEN** devuelve `false`

### Requirement: Eventos del campo
El control SHALL emitir `fin-input` en cada cambio de valor y `fin-change` al confirmarlo, con `detail.value`, ambos con `bubbles` y `composed`.

#### Scenario: Escritura del usuario
- **WHEN** la persona escribe en el control
- **THEN** se emite `fin-input` con `detail.value` igual al valor actual
- **AND** `fin-change` se emite al perder el foco o confirmar

### Requirement: Foco visible y orden de tabulación
El control SHALL mostrar el anillo de foco definido por los tokens y MUST ser alcanzable por teclado en el orden del DOM.

#### Scenario: Navegación por teclado
- **WHEN** la persona avanza con Tab hasta el control
- **THEN** el control recibe foco y se ve el anillo de foco

### Requirement: Ids únicos
Cada instancia SHALL generar ids únicos para label, hint y error, de modo que varias instancias en una página no colisionen.

#### Scenario: Dos instancias
- **WHEN** hay dos controles en la misma página
- **THEN** los ids de sus partes internas son distintos
