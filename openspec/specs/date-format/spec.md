# date-format Specification

## Purpose
Centralizar el formato y la agrupación de fechas para que los componentes muestren fechas de calendario correctas con `Intl`, sin desfases de zona horaria.

## Requirements

### Requirement: Locale por defecto y configuración
El sistema SHALL formatear fechas con el locale configurado para montos (`es-CO` por defecto) y permitir sobrescribirlo por componente con `locale`, y una zona horaria opcional con `time-zone`.

#### Scenario: Formato por defecto
- **WHEN** se formatea la fecha "2026-03-03" sin configuración
- **THEN** el resultado usa el formato largo de `es-CO`

#### Scenario: Locale por componente
- **WHEN** un componente tiene `locale="en-US"`
- **THEN** las fechas se muestran en el formato de `en-US`

### Requirement: Fechas de calendario sin desfase
Una fecha sin hora ("YYYY-MM-DD") SHALL tratarse como fecha de calendario y mostrarse con el mismo día sin importar la zona horaria del navegador.

#### Scenario: Zona horaria al oeste de UTC
- **GIVEN** un navegador en una zona horaria detrás de UTC
- **WHEN** se formatea "2026-03-03"
- **THEN** el resultado muestra el 3 de marzo y no el 2

### Requirement: Fechas con hora
Una fecha con hora y zona (ISO 8601) SHALL convertirse a la zona indicada por `time-zone` o, si no se define, a la del navegador antes de obtener el día y la hora mostrados.

#### Scenario: Zona explícita
- **GIVEN** `time-zone="America/Bogota"`
- **WHEN** se formatea "2026-03-04T03:30:00Z"
- **THEN** el día mostrado es el 3 de marzo y la hora es 22:30

### Requirement: Etiqueta de grupo por día
El sistema SHALL generar etiquetas de grupo: "hoy" y "ayer" (según `Intl.RelativeTimeFormat` del locale, con inicial mayúscula) para el día actual y el anterior, y la fecha larga del locale para el resto.

#### Scenario: Día actual
- **GIVEN** que hoy es 2026-03-03 y el locale `es-CO`
- **WHEN** se genera la etiqueta del grupo de "2026-03-03"
- **THEN** el resultado es "Hoy"

#### Scenario: Día anterior
- **WHEN** se genera la etiqueta del grupo de "2026-03-02"
- **THEN** el resultado es "Ayer"

#### Scenario: Día lejano
- **WHEN** se genera la etiqueta del grupo de "2026-02-10"
- **THEN** el resultado es la fecha larga de `es-CO`

### Requirement: Reloj inyectable
El cálculo de "hoy" SHALL poder fijarse mediante una función de reloj sustituible, de modo que las pruebas sean deterministas.

#### Scenario: Reloj fijo
- **GIVEN** un reloj fijado a 2026-03-03
- **WHEN** se genera la etiqueta del grupo de "2026-03-03"
- **THEN** el resultado es "Hoy" sin depender de la fecha real

### Requirement: Fechas inválidas
El sistema SHALL devolver un resultado vacío y registrar una advertencia en modo desarrollo cuando la fecha no sea interpretable, sin lanzar excepciones.

#### Scenario: Texto inválido
- **WHEN** se formatea "no-es-fecha"
- **THEN** el resultado es vacío y se registra una advertencia
