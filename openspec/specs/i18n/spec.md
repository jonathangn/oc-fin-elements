# i18n Specification

## Purpose
Permitir que todo texto propio de los componentes de fin-elements se muestre en el idioma del usuario, se pueda sobrescribir desde el proyecto consumidor y se integre con `@open-cells/localize` sin imponerlo como dependencia.

## Requirements

### Requirement: Mensajes por defecto en español e inglés
Cada componente SHALL traer mensajes por defecto en `es` y `en` para todo texto que renderiza por sí mismo (etiquetas de botones internos, estados, errores genéricos), identificados con claves `<componente>.<clave>`.

#### Scenario: Idioma español
- **GIVEN** un documento con `<html lang="es">`
- **WHEN** se renderiza un componente con texto propio
- **THEN** muestra el mensaje en español

#### Scenario: Idioma inglés
- **GIVEN** un documento con `<html lang="en">`
- **WHEN** se renderiza el mismo componente
- **THEN** muestra el mensaje en inglés

### Requirement: Resolución del idioma
El componente SHALL resolver su idioma desde el atributo `lang` del propio elemento o el ancestro más cercano que lo declare, y si no existe, desde `<html lang>`; una variante regional (`es-CO`) MUST usar el idioma base (`es`), y un idioma sin mensajes MUST usar `es`.

#### Scenario: Idioma por ancestro
- **GIVEN** `<html lang="es">` y un contenedor con `lang="en"` que incluye un componente
- **WHEN** el componente se renderiza
- **THEN** usa los mensajes en inglés

#### Scenario: Variante regional
- **WHEN** el idioma resuelto es `es-CO`
- **THEN** el componente usa los mensajes de `es`

#### Scenario: Idioma sin soporte
- **WHEN** el idioma resuelto es `fr`
- **THEN** el componente usa los mensajes de `es`

### Requirement: Sobrescritura mediante la propiedad messages
Todo componente SHALL aceptar una propiedad `messages` con un objeto parcial de claves y textos que tiene prioridad sobre los mensajes por defecto, sin requerir redefinir las claves no sobrescritas.

#### Scenario: Sobrescribir un mensaje
- **GIVEN** un componente con `messages` que define solo una clave
- **WHEN** se renderiza
- **THEN** muestra el texto sobrescrito para esa clave y los mensajes por defecto para las demás

### Requirement: Parámetros y plurales en mensajes
Los mensajes SHALL admitir parámetros con la sintaxis `{nombre}` y, cuando se pasa un parámetro `count`, SHALL seleccionar la clave con sufijo `-one` u `-other` según `Intl.PluralRules` del idioma resuelto.

#### Scenario: Mensaje con parámetros
- **GIVEN** el mensaje "Paso {current} de {total}"
- **WHEN** se resuelve con `current` 2 y `total` 3
- **THEN** el resultado es "Paso 2 de 3"

#### Scenario: Plural
- **GIVEN** las claves `items-one` ("{count} movimiento") e `items-other` ("{count} movimientos")
- **WHEN** se resuelve la clave base `items` con `count` 1 y luego con `count` 5
- **THEN** los resultados son "1 movimiento" y "5 movimientos"

#### Scenario: Parámetro ausente
- **WHEN** el mensaje usa `{total}` y no se pasa ese parámetro
- **THEN** el resultado conserva el texto `{total}` sin lanzar error

### Requirement: Reactividad ante cambios de idioma
Los componentes SHALL volver a renderizar con el nuevo idioma cuando cambie `lang` en el elemento, en un ancestro o en `<html>`, sin recargar la página.

#### Scenario: Cambio de idioma en caliente
- **GIVEN** un componente mostrado en español
- **WHEN** se cambia `document.documentElement.lang` a "en"
- **THEN** el componente se actualiza al inglés

### Requirement: Texto del consumidor sin traducir
Los componentes SHALL NOT traducir el texto recibido por propiedad o slot (label, hint, error, contenido de slots); ese texto lo provee ya traducido el consumidor.

#### Scenario: Label recibido por propiedad
- **WHEN** un componente recibe `label="Monto"` con idioma `en`
- **THEN** muestra "Monto" sin modificarlo

### Requirement: Clave faltante
Si falta un mensaje en el idioma resuelto, el componente SHALL usar el mensaje de `es`, y si no existe en ninguno SHALL mostrar la clave y registrar una advertencia en consola en modo desarrollo.

#### Scenario: Clave inexistente
- **WHEN** un componente solicita una clave que no existe en ningún idioma
- **THEN** muestra la clave y emite una advertencia en consola

### Requirement: Adaptador opcional para Open Cells
El paquete SHALL ofrecer un entry point `fin-elements/open-cells` que, al activarse, resuelva los mensajes mediante `@open-cells/localize` usando las claves `fin-elements.<componente>.<clave>`, publique un `locales.json` con todas las claves en `es` y `en`, y MUST NOT ser necesario para usar la librería.

#### Scenario: Uso sin Open Cells
- **WHEN** una página importa `fin-elements` sin instalar `@open-cells/localize`
- **THEN** los componentes funcionan y se traducen con los mensajes por defecto

#### Scenario: Uso con Open Cells
- **GIVEN** una app que activa el adaptador y cuyo `locales.json` define `fin-elements.fin-input.show-password` con un texto propio
- **WHEN** el componente se renderiza
- **THEN** muestra el texto provisto por `@open-cells/localize`

#### Scenario: Clave ausente en la app
- **GIVEN** el adaptador activo y una clave que la app no definió
- **WHEN** el componente se renderiza
- **THEN** usa el mensaje por defecto de la librería

#### Scenario: El adaptador no carga recursos por su cuenta
- **WHEN** el adaptador se activa
- **THEN** no solicita ningún archivo de recursos; la app decide cuándo y desde dónde cargar los textos

#### Scenario: Cambio de idioma de la app
- **GIVEN** el adaptador activo
- **WHEN** la app cambia su idioma y `@open-cells/localize` emite `app-localize-status-change` o `app-localize-resources-loaded`
- **THEN** los componentes se vuelven a renderizar con los textos del nuevo idioma

### Requirement: Catálogo de mensajes publicado
El build SHALL generar `dist/locales/locales.json` con todas las claves de todos los componentes en el formato idioma → clave → texto que usa `@open-cells/localize`.

#### Scenario: Archivo generado
- **WHEN** se ejecuta `pnpm run build`
- **THEN** existe `dist/locales/locales.json` con las claves `fin-elements.*` de `es` y `en`
