# component-docs Specification

## Purpose
Documentar los componentes con Storybook como catálogo vivo, con una convención de stories y de API pública que todos los componentes siguen.

## Requirements

### Requirement: Catálogo Storybook ejecutable
El sistema SHALL ofrecer `pnpm run storybook` para desarrollo y `pnpm run build-storybook` para generar un sitio estático.

#### Scenario: Build estático de Storybook
- **WHEN** se ejecuta `pnpm run build-storybook`
- **THEN** el comando termina con código 0 y genera `storybook-static/` con el índice de stories

### Requirement: Convención de stories
Cada componente SHALL tener su story en `src/components/fin-<name>/fin-<name>.stories.js` y Storybook MUST descubrir automáticamente ese patrón.

#### Scenario: Descubrimiento automático
- **WHEN** se añade un archivo `fin-<name>.stories.js` en la carpeta de un componente
- **THEN** la story aparece en el catálogo sin editar la configuración de Storybook

### Requirement: Documentación de API pública
Las stories SHALL mostrar propiedades, atributos, eventos, slots y CSS parts del componente a partir de su JSDoc, y la plantilla de story MUST incluir una sección para cada uno.

#### Scenario: Plantilla de story
- **WHEN** se consulta la plantilla de story del proyecto
- **THEN** incluye secciones de propiedades, eventos, slots, CSS parts, claves de mensajes i18n, variantes de hint y error, y notas de accesibilidad

### Requirement: Tokens disponibles en Storybook
Storybook SHALL cargar el CSS de tokens para que las stories se vean con el tema base y permitan sobrescribir tokens.

#### Scenario: Story con tema base
- **WHEN** se abre cualquier story
- **THEN** las custom properties `--fin-*` están definidas en el documento de la story

### Requirement: Selector de tema e idioma en Storybook
Storybook SHALL ofrecer un control global para alternar tema claro/oscuro y el idioma (`es`/`en`) que se aplican al documento de cada story.

#### Scenario: Cambiar a tema oscuro
- **WHEN** se selecciona "dark" en el control de tema
- **THEN** el documento de la story recibe `data-fin-theme="dark"` y los tokens semánticos adoptan el tema oscuro

#### Scenario: Cambiar idioma
- **WHEN** se selecciona "en" en el control de idioma
- **THEN** el atributo `lang` del documento de la story pasa a "en"

### Requirement: Verificación de accesibilidad en stories
Storybook SHALL incluir una verificación automática de accesibilidad visible para cada story.

#### Scenario: Panel de accesibilidad
- **WHEN** se abre una story en el modo de desarrollo
- **THEN** el panel de accesibilidad muestra el resultado de las reglas automáticas para esa story
