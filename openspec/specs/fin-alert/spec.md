# fin-alert Specification

## Purpose
Mostrar mensajes en línea de información, éxito, advertencia y error que se anuncian a tecnologías de asistencia y no dependen solo del color.

## Requirements

### Requirement: API pública de fin-alert
`<fin-alert>` SHALL exponer las propiedades `variant` ("info", "success", "warning", "error"; por defecto "info"), `heading` y `dismissible`; los slots `default` e `icon`; las CSS parts `container`, `icon`, `heading` y `dismiss`; y el evento `fin-dismiss`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza `<fin-alert>Texto</fin-alert>`
- **THEN** es de variante info, no descartable y muestra "Texto"

### Requirement: Rol anunciable según gravedad
El alert SHALL usar `role="alert"` para las variantes "error" y "warning" y `role="status"` para "info" y "success".

#### Scenario: Alert de error
- **WHEN** `variant="error"`
- **THEN** el contenedor tiene `role="alert"`

#### Scenario: Alert informativo
- **WHEN** `variant="info"`
- **THEN** el contenedor tiene `role="status"`

### Requirement: No depende solo del color
Cada variante SHALL mostrar un icono distinto y MUST exponer el tipo de mensaje a tecnologías de asistencia mediante un texto traducido (`fin-alert.error`, `fin-alert.warning`, `fin-alert.success`, `fin-alert.info`).

#### Scenario: Tipo accesible
- **WHEN** `variant="success"` con idioma `es`
- **THEN** el alert expone un texto accesible con el tipo "Éxito" antes del contenido

### Requirement: Descartable
Con `dismissible` el alert SHALL mostrar un botón con nombre accesible traducido (`fin-alert.dismiss`), y al activarlo SHALL emitir `fin-dismiss` (bubbles y composed) y ocultarse.

#### Scenario: Descartar
- **GIVEN** un alert con `dismissible`
- **WHEN** la persona activa el botón de cerrar
- **THEN** se emite `fin-dismiss` y el alert deja de mostrarse

### Requirement: Apariencia tematizable
El alert SHALL usar tokens semánticos de feedback y cumplir contraste AA en tema claro y oscuro.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderiza cada variante
- **THEN** texto y fondo cumplen contraste de al menos 4.5:1
