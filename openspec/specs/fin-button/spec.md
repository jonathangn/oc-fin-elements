# fin-button Specification

## Purpose
Ofrecer un botón accesible y tematizable para acciones primarias y secundarias, con estado de carga y envío de formularios.

## Requirements

### Requirement: API pública de fin-button
`<fin-button>` SHALL exponer las propiedades `variant` ("primary", "secondary", "ghost", "danger"; por defecto "primary"), `type` ("button", "submit", "reset"; por defecto "button"), `disabled` y `loading`; los slots `default`, `prefix` y `suffix`; y la CSS part `button`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza `<fin-button>Enviar</fin-button>`
- **THEN** es de variante primary, tipo button y muestra "Enviar"

### Requirement: Activación por teclado y puntero
El botón SHALL activarse con clic, Enter y Espacio, y un clic MUST emitirse como evento `click` nativo desde el elemento host.

#### Scenario: Activación por teclado
- **GIVEN** un botón con foco
- **WHEN** la persona pulsa Enter o Espacio
- **THEN** se emite un evento `click` en el host

### Requirement: Envío y reinicio de formularios
Con `type="submit"` o `type="reset"` el botón SHALL enviar o reiniciar el formulario ancestro.

#### Scenario: Botón submit
- **GIVEN** un formulario con un `<fin-button type="submit">`
- **WHEN** se activa el botón
- **THEN** el formulario emite su evento `submit`

### Requirement: Estado deshabilitado
Con `disabled` el botón SHALL no recibir foco, no emitir `click` y exponerse como deshabilitado a tecnologías de asistencia.

#### Scenario: Clic en botón deshabilitado
- **WHEN** la persona hace clic en un botón con `disabled`
- **THEN** no se emite `click` ni se envía el formulario

### Requirement: Estado de carga
Con `loading` el botón SHALL mostrar un indicador, impedir nuevas activaciones, exponer `aria-busy="true"` y mantener su ancho para evitar saltos de diseño.

#### Scenario: Botón cargando
- **WHEN** `loading` está activo
- **THEN** se muestra el indicador y un clic no emite `click`
- **AND** el texto accesible incluye el mensaje `fin-button.loading`

### Requirement: Mensajes i18n del botón
El botón SHALL definir la clave `fin-button.loading` en `es` y `en`.

#### Scenario: Idioma inglés
- **WHEN** el idioma es `en` y `loading` está activo
- **THEN** el anuncio accesible usa el mensaje en inglés

### Requirement: Apariencia tematizable
Las variantes SHALL usar solo tokens semánticos y cumplir contraste AA en tema claro y oscuro, con foco visible.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderiza cada variante
- **THEN** el contraste texto/fondo es al menos 4.5:1
