# fin-stepper Specification

## Purpose
Mostrar el progreso de un flujo de varios pasos y permitir volver a pasos completados, con anuncio accesible del paso actual y versión compacta en móvil.

## Requirements

### Requirement: API pública de fin-stepper
`<fin-stepper>` SHALL exponer las propiedades `steps` (lista de `{ id, label }` ya traducida), `current` (índice del paso actual, desde 0) y `label` (nombre accesible de la navegación); las CSS parts `list`, `step`, `indicator`, `label`, `summary` y `progress`; y el evento `fin-step-select`. El componente MUST ser controlado: no cambia `current` por sí mismo.

#### Scenario: Valores por defecto
- **WHEN** se renderiza un stepper con 3 pasos y sin `current`
- **THEN** el primer paso es el actual y los demás están pendientes

### Requirement: Estados de los pasos
Cada paso SHALL estar en uno de tres estados derivados de `current`: completado (índice menor), actual (igual) o pendiente (mayor), y cada estado MUST distinguirse con un indicador distinto (marca, número resaltado, número atenuado) además del color.

#### Scenario: Segundo paso de tres
- **GIVEN** `current="1"` y 3 pasos
- **WHEN** se renderiza el stepper
- **THEN** el primer paso está completado, el segundo es el actual y el tercero está pendiente

### Requirement: Estructura y anuncio accesible
El stepper SHALL renderizar una navegación (`nav`) con lista ordenada, marcar el paso actual con `aria-current="step"` y exponer a cada paso un nombre que incluya su estado traducido (`fin-stepper.completed`, `fin-stepper.current`, `fin-stepper.upcoming`).

#### Scenario: Nombre de un paso completado
- **GIVEN** idioma `es` y el primer paso "Monto" completado
- **WHEN** un lector de pantalla recorre la lista
- **THEN** anuncia "Monto, completado"

#### Scenario: Paso actual
- **WHEN** se renderiza el stepper
- **THEN** exactamente un elemento tiene `aria-current="step"`

### Requirement: Anuncio del cambio de paso
Cuando `current` cambia, el stepper SHALL anunciar en una región `aria-live="polite"` el mensaje `fin-stepper.step-of` con el número y el total ("Paso 2 de 3") seguido del nombre del paso, y MUST NOT anunciarlo en la primera renderización.

#### Scenario: Avanzar un paso
- **GIVEN** `current="0"`
- **WHEN** el consumidor asigna `current="1"`
- **THEN** la región en vivo contiene "Paso 2 de 3: " seguido de la etiqueta del segundo paso

#### Scenario: Primera renderización
- **WHEN** el stepper se renderiza por primera vez
- **THEN** la región en vivo está vacía

### Requirement: Navegación hacia pasos completados
Los pasos completados SHALL ser botones operables por clic, Enter y Espacio que emiten `fin-step-select` con `detail.index` y `detail.id`, y los pasos actual y pendientes MUST NOT ser interactivos, de modo que no se pueda saltar hacia adelante.

#### Scenario: Volver a un paso completado
- **GIVEN** `current="2"`
- **WHEN** la persona activa el primer paso
- **THEN** se emite `fin-step-select` con `detail.index` 0 y el `id` de ese paso
- **AND** `current` no cambia hasta que el consumidor lo asigne

#### Scenario: Paso pendiente
- **GIVEN** `current="0"`
- **WHEN** la persona intenta activar el tercer paso
- **THEN** no se emite ningún evento y el paso no es enfocable

### Requirement: Resumen compacto en móvil
En anchos reducidos el stepper SHALL mostrar un resumen "Paso N de M" con el nombre del paso actual y una barra de progreso en lugar de la lista completa, sin perder la información para tecnologías de asistencia.

#### Scenario: Ancho móvil
- **GIVEN** un contenedor de 320 px de ancho
- **WHEN** se renderiza el stepper
- **THEN** se muestra el resumen con barra de progreso y la lista completa permanece disponible para lectores de pantalla

### Requirement: Valores fuera de rango
Si `current` está fuera del rango de `steps`, el stepper SHALL limitarlo al primer o último paso y registrar una advertencia en modo desarrollo, y con `steps` vacío MUST NOT renderizar nada.

#### Scenario: Índice excesivo
- **GIVEN** 3 pasos y `current="7"`
- **WHEN** se renderiza el stepper
- **THEN** el tercer paso es el actual y se registra una advertencia

### Requirement: Apariencia tematizable y accesible
El stepper SHALL usar solo tokens semánticos, cumplir contraste AA en tema claro y oscuro, mostrar foco visible en los pasos interactivos y no requerir desplazamiento horizontal en 320 px.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderizan pasos completados, actual y pendientes
- **THEN** los pares de texto/fondo cumplen contraste de al menos 4.5:1

### Requirement: Mensajes i18n del stepper
El stepper SHALL definir en `es` y `en` las claves `fin-stepper.step-of` (con `{current}` y `{total}`), `fin-stepper.completed`, `fin-stepper.current`, `fin-stepper.upcoming` y `fin-stepper.nav-label`.

#### Scenario: Resumen en inglés
- **GIVEN** idioma `en`, `current="1"` y 3 pasos
- **WHEN** se renderiza el resumen
- **THEN** muestra "Step 2 of 3"
