# fin-transaction-list Specification

## Purpose
Mostrar una lista de movimientos bancarios legible y accesible, agrupada por día, con estados de carga, vacío y error, para el dashboard y el detalle de cuenta.

## Requirements

### Requirement: API pública de fin-transaction-list
`<fin-transaction-list>` SHALL exponer las propiedades `transactions` (lista de `{ id, description, amount, date, status? }`, con `amount` como cadena decimal con signo), `currency`, `locale`, `time-zone`, `loading`, `error` (texto ya traducido), `selectable` y `skeleton-count`; los slots `empty` y `error`; las CSS parts `list`, `group`, `group-heading`, `item`, `description`, `amount`, `date` y `status`; y los eventos `fin-transaction-select` y `fin-retry`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza `<fin-transaction-list>` con una lista de movimientos
- **THEN** usa COP y `es-CO`, no es seleccionable y muestra los movimientos agrupados

### Requirement: Agrupación por día
La lista SHALL mantener el orden recibido y agrupar los movimientos consecutivos del mismo día bajo un encabezado de grupo con la etiqueta de `date-format`.

#### Scenario: Dos días
- **GIVEN** tres movimientos de "2026-03-03" y dos de "2026-03-02", recibidos en ese orden
- **WHEN** se renderiza la lista
- **THEN** hay dos grupos con los encabezados "Hoy" y "Ayer" (con reloj fijado a 2026-03-03) y 3 y 2 movimientos respectivamente

#### Scenario: Orden respetado
- **WHEN** los movimientos llegan con días intercalados
- **THEN** la lista no los reordena y crea un grupo nuevo en cada cambio de día

### Requirement: Monto firmado que no depende del color
El monto SHALL formatearse con `money-format` y mostrar signo explícito: egresos (negativos) con "−" e ingresos (positivos) con "+", acompañados de un icono de dirección y de un texto accesible ("ingreso"/"egreso"), de modo que no dependan solo del color.

#### Scenario: Egreso
- **GIVEN** un movimiento con `amount="-85000"`
- **WHEN** se renderiza
- **THEN** el monto muestra el signo negativo y el valor formateado
- **AND** el texto accesible incluye "egreso"

#### Scenario: Ingreso
- **GIVEN** un movimiento con `amount="120000"`
- **WHEN** se renderiza
- **THEN** el monto muestra el signo positivo y el texto accesible incluye "ingreso"

### Requirement: Estado del movimiento
Un movimiento con `status` "pending" o "failed" SHALL mostrar una etiqueta de texto traducida (`fin-transaction-list.status-pending`, `fin-transaction-list.status-failed`), y uno "completed" o sin estado MUST NOT mostrar etiqueta.

#### Scenario: Movimiento pendiente
- **GIVEN** un movimiento con `status="pending"` e idioma `es`
- **WHEN** se renderiza
- **THEN** muestra la etiqueta "Pendiente"

### Requirement: Estado de carga
Con `loading` la lista SHALL mostrar `skeleton-count` filas de esqueleto (5 por defecto) en lugar de los movimientos, exponer `aria-busy="true"` y anunciar el mensaje `fin-transaction-list.loading` a tecnologías de asistencia.

#### Scenario: Cargando
- **WHEN** `loading` está activo
- **THEN** se muestran filas de esqueleto, no se muestran movimientos y el contenedor tiene `aria-busy="true"`

### Requirement: Estado vacío
Sin movimientos y sin `loading` ni `error`, la lista SHALL mostrar el contenido del slot `empty` o, si no se provee, el mensaje `fin-transaction-list.empty`.

#### Scenario: Lista vacía por defecto
- **WHEN** `transactions` está vacío e idioma `es`
- **THEN** se muestra el mensaje "Aún no tienes movimientos"

#### Scenario: Slot personalizado
- **WHEN** se provee contenido en el slot `empty`
- **THEN** se muestra ese contenido en lugar del mensaje por defecto

### Requirement: Estado de error con reintento
Con `error` la lista SHALL mostrar el texto en un `fin-alert` de variante error, un botón de reintento traducido (`fin-transaction-list.retry`) y emitir `fin-retry` al activarlo, sin mostrar movimientos obsoletos.

#### Scenario: Error y reintento
- **GIVEN** `error="No pudimos cargar tus movimientos"`
- **WHEN** la persona activa el botón de reintento
- **THEN** se emite `fin-retry` y el mensaje de error se anuncia con rol de alerta

### Requirement: Selección de un movimiento
Con `selectable` cada fila SHALL ser un botón operable por clic, Enter y Espacio que emite `fin-transaction-select` con `detail.transaction` (el objeto recibido), y sin `selectable` las filas MUST NOT ser interactivas.

#### Scenario: Seleccionar por teclado
- **GIVEN** una lista `selectable`
- **WHEN** la persona enfoca una fila y pulsa Enter
- **THEN** se emite `fin-transaction-select` con el movimiento correspondiente

#### Scenario: Lista no seleccionable
- **WHEN** `selectable` no está activo
- **THEN** ninguna fila es enfocable por teclado

### Requirement: Nombre accesible de cada fila
Cada fila SHALL poder leerse como una sola frase con descripción, tipo, monto y fecha (por ejemplo "Supermercado, egreso de 85.000 pesos, 3 de marzo"), usando el mensaje `fin-transaction-list.row-label` con parámetros.

#### Scenario: Anuncio de una fila
- **GIVEN** un movimiento "Supermercado", `amount="-85000"`, fecha "2026-03-03"
- **WHEN** un lector de pantalla recorre la fila
- **THEN** anuncia descripción, tipo, monto y fecha en una sola frase

### Requirement: Estructura semántica
La lista SHALL usar una lista semántica por grupo con encabezado de grupo, de modo que la navegación por encabezados y por listas funcione en lectores de pantalla.

#### Scenario: Navegación por encabezados
- **WHEN** una tecnología de asistencia lista los encabezados de la lista
- **THEN** aparece un encabezado por cada grupo de día

### Requirement: Rendimiento acotado
La lista SHALL renderizar hasta 200 movimientos sin virtualización y su documentación MUST indicar ese límite.

#### Scenario: Lista larga
- **WHEN** se renderizan 200 movimientos
- **THEN** la lista se muestra completa y la story documenta el límite

### Requirement: Apariencia tematizable y responsive
La lista SHALL usar solo tokens semánticos, cumplir contraste AA en tema claro y oscuro, mostrar foco visible y adaptarse a anchos móviles sin desbordar ni truncar el monto.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderizan ingresos, egresos y estados
- **THEN** los pares de texto/fondo cumplen contraste de al menos 4.5:1

### Requirement: Mensajes i18n de la lista
La lista SHALL definir en `es` y `en` las claves `fin-transaction-list.loading`, `empty`, `retry`, `status-pending`, `status-failed`, `type-income`, `type-expense` y `row-label` (con `{description}`, `{type}`, `{amount}` y `{date}`).

#### Scenario: Lista vacía en inglés
- **GIVEN** idioma `en` y sin movimientos
- **WHEN** se renderiza la lista
- **THEN** el mensaje vacío está en inglés
