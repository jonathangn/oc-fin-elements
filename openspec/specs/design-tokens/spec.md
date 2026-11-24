# design-tokens Specification

## Purpose
Proveer tokens de diseño definidos en Sass y publicados como CSS custom properties `--fin-*`, de modo que los componentes sean tematizables desde fuera sin tocar su código.

## Requirements

### Requirement: Tokens publicados como custom properties
El sistema SHALL compilar los tokens de `src/styles/tokens/*.scss` a un CSS que declare custom properties con prefijo `--fin-*` en `:root`.

#### Scenario: Compilación de tokens
- **WHEN** se ejecuta el build
- **THEN** el CSS de tokens resultante declara `--fin-*` para color, espaciado, tipografía, radio de borde y anillo de foco
- **AND** no declara propiedades sin el prefijo `--fin-`

### Requirement: Tokens organizados por categoría
Los tokens SHALL definirse en archivos SCSS separados por categoría (color, espaciado, tipografía, forma, foco).

#### Scenario: Añadir un token
- **WHEN** se añade un token nuevo a su archivo de categoría
- **THEN** aparece como custom property en el CSS compilado sin cambios adicionales de configuración

### Requirement: Tokens primitivos y semánticos
El sistema SHALL separar tokens primitivos (valores crudos de paleta, escala) de tokens semánticos (`--fin-color-surface`, `--fin-color-text`, `--fin-color-border`, `--fin-color-error`, etc.), y los componentes MUST consumir únicamente tokens semánticos.

#### Scenario: Consumo semántico
- **WHEN** se inspecciona el CSS de cualquier componente
- **THEN** solo referencia custom properties semánticas `--fin-*` y ninguna primitiva

### Requirement: Temas claro y oscuro
El sistema SHALL ofrecer un tema claro y uno oscuro que reasignan los tokens semánticos mediante el atributo `data-fin-theme` ("light" o "dark") en cualquier ancestro, y MUST aplicar el tema oscuro según `prefers-color-scheme` cuando no hay atributo.

#### Scenario: Tema forzado por atributo
- **GIVEN** un contenedor con `data-fin-theme="dark"`
- **WHEN** un elemento dentro de él calcula `--fin-color-surface`
- **THEN** obtiene el valor del tema oscuro, aunque el sistema operativo use tema claro

#### Scenario: Tema según el sistema
- **GIVEN** un documento sin atributo `data-fin-theme` y preferencia de color oscura
- **WHEN** se calcula `--fin-color-surface`
- **THEN** se obtiene el valor del tema oscuro

### Requirement: Contraste accesible en ambos temas
Las combinaciones texto/fondo, borde/fondo y estados de error y de foco de ambos temas SHALL cumplir contraste WCAG 2.1 AA (4.5:1 texto normal, 3:1 texto grande y componentes de UI).

#### Scenario: Verificación de contraste
- **WHEN** se ejecuta la prueba de contraste sobre los pares definidos en el tema claro y en el oscuro
- **THEN** todos los pares de ambos temas cumplen el ratio mínimo de AA

### Requirement: Tokens de feedback de campos
El sistema SHALL definir tokens semánticos para estados de hint, error, éxito y deshabilitado (texto, borde y fondo) para que los controles de formulario los reutilicen.

#### Scenario: Tokens de estado disponibles
- **WHEN** se inspecciona el CSS de tokens compilado
- **THEN** existen tokens de color y borde para hint, error, éxito y deshabilitado en ambos temas

### Requirement: Tematización desde fuera
Un consumidor SHALL poder sobrescribir cualquier token `--fin-*` en un ancestro del componente y el cambio MUST reflejarse dentro del Shadow DOM.

#### Scenario: Sobrescribir un color
- **GIVEN** un elemento de prueba que usa `--fin-color-primary` dentro de su Shadow DOM
- **WHEN** un contenedor ancestro redefine `--fin-color-primary`
- **THEN** el estilo calculado del elemento usa el valor redefinido

### Requirement: Foco visible por defecto
El tema base SHALL definir un token de anillo de foco visible que los componentes usen en todos los elementos interactivos.

#### Scenario: Token de foco disponible
- **WHEN** se inspecciona el CSS de tokens compilado
- **THEN** existen los tokens de color, ancho y desplazamiento del anillo de foco
