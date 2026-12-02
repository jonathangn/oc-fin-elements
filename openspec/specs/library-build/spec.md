# library-build Specification

## Purpose
Define cómo se empaqueta y consume la librería fin-elements: un build ESM que funciona sin framework y dentro de Open Cells, con Lit como única dependencia de runtime.

## Requirements

### Requirement: Build de librería ESM
El sistema SHALL generar con `pnpm run build` un directorio `dist/` con módulos ESM y el CSS de tokens, sin errores ni advertencias de build.

#### Scenario: Build exitoso
- **WHEN** se ejecuta `pnpm run build` en un checkout limpio tras `pnpm install --frozen-lockfile`
- **THEN** el comando termina con código 0
- **AND** `dist/` contiene el bundle ESM de la librería y el archivo CSS de tokens

### Requirement: Nombre del paquete
El paquete SHALL publicarse bajo el nombre npm `fin-elements`, y todos los especificadores de importación documentados MUST usar ese nombre.

#### Scenario: Nombre en el manifiesto
- **WHEN** se inspecciona el campo `name` de `package.json`
- **THEN** su valor es `fin-elements`

#### Scenario: Importación documentada
- **WHEN** el README muestra cómo importar un componente
- **THEN** el especificador comienza con `fin-elements`

### Requirement: Punto de entrada y exports por componente
El paquete SHALL exponer un punto de entrada principal que registra todos los custom elements y exports individuales por componente para cargarlos de forma independiente.

#### Scenario: Importar la librería completa
- **WHEN** una página HTML importa el módulo principal del paquete
- **THEN** todos los componentes `fin-*` publicados quedan registrados en `customElements`

#### Scenario: Importar un solo componente
- **WHEN** un consumidor importa únicamente el export de `fin-<name>`
- **THEN** solo ese custom element queda registrado

### Requirement: Dependencias de runtime limitadas
El paquete SHALL declarar como única dependencia de runtime `lit`, y toda herramienta de build, prueba o documentación MUST ser dependencia de desarrollo.

#### Scenario: Auditoría de dependencias
- **WHEN** se inspecciona la sección de dependencias de runtime de `package.json`
- **THEN** solo aparece `lit`

### Requirement: Uso sin framework
Los componentes SHALL poder usarse en una página HTML estática sin bundler ni framework.

#### Scenario: Página HTML de ejemplo
- **WHEN** se abre una página HTML que carga el build con una etiqueta `<script type="module">`
- **THEN** los custom elements registrados se renderizan sin errores en consola

### Requirement: Versión de runtime fijada
El proyecto SHALL declarar la versión de Node soportada (`.nvmrc` y `engines`) y MUST fallar de forma clara con una versión no soportada.

#### Scenario: Versión de Node consistente
- **WHEN** CI y el entorno local usan la versión indicada en `.nvmrc`
- **THEN** `pnpm install --frozen-lockfile` y `pnpm run build` producen el mismo resultado
