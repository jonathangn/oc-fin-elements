# fin-account-card Specification

## Purpose
Mostrar una cuenta bancaria con sus datos sensibles protegidos por defecto, permitiendo revelar el saldo de forma controlada y, opcionalmente, elegir la cuenta.

## Requirements

### Requirement: API pública de fin-account-card
`<fin-account-card>` SHALL exponer las propiedades `name`, `type` ("savings", "checking", "credit-card", "other"), `number`, `balance` (cadena decimal), `currency`, `locale`, `balance-visible`, `reveal-timeout`, `selectable`, `selected` y `loading`; los slots `actions` e `icon`; las CSS parts `card`, `name`, `type`, `number`, `balance`, `toggle` y `select`; y los eventos `fin-visibility-change` y `fin-selected-change`.

#### Scenario: Valores por defecto
- **WHEN** se renderiza una tarjeta solo con `name`, `number` y `balance`
- **THEN** el saldo está oculto, la tarjeta no es seleccionable y la moneda es COP

### Requirement: Número de cuenta enmascarado siempre
La tarjeta SHALL mostrar el número como máscara con los últimos cuatro dígitos y MUST NOT incluir el número completo en el DOM visible ni en el árbol de accesibilidad, ni al revelar el saldo.

#### Scenario: Número enmascarado
- **WHEN** `number="1234567890124821"`
- **THEN** la tarjeta muestra "•••• 4821"
- **AND** el DOM no contiene la cadena "1234567890124821"

### Requirement: Saldo oculto por defecto
La tarjeta SHALL mostrar el saldo enmascarado (por ejemplo "••••••") salvo que `balance-visible` esté activo, y MUST NOT incluir el valor real del saldo en el DOM mientras está oculto.

#### Scenario: Saldo oculto
- **GIVEN** `balance="2350000"`
- **WHEN** la tarjeta se renderiza sin `balance-visible`
- **THEN** el saldo se muestra enmascarado
- **AND** el DOM no contiene el valor "2.350.000" ni "2350000"

### Requirement: Mostrar y ocultar saldo
La tarjeta SHALL incluir un botón con nombre accesible traducido y `aria-pressed` que alterna la visibilidad del saldo, emitir `fin-visibility-change` con `detail.visible` y anunciar el cambio en una región `aria-live`.

#### Scenario: Revelar saldo
- **WHEN** la persona activa el botón de mostrar saldo
- **THEN** el saldo se muestra formateado con la moneda y el locale
- **AND** `fin-visibility-change` se emite con `detail.visible` verdadero
- **AND** el botón tiene `aria-pressed="true"`

#### Scenario: Ocultar saldo
- **GIVEN** el saldo visible
- **WHEN** la persona activa el botón
- **THEN** el saldo vuelve a enmascararse

### Requirement: Re-enmascarado automático
La tarjeta SHALL volver a ocultar el saldo cuando pase `reveal-timeout` milisegundos (30000 por defecto; 0 lo desactiva), y cuando la pestaña deje de estar visible, emitiendo `fin-visibility-change`; al desconectarse del DOM SHALL ocultar el saldo y cancelar el temporizador sin emitir evento.

#### Scenario: Tiempo agotado
- **GIVEN** `reveal-timeout="5000"` y el saldo visible
- **WHEN** transcurren 5 segundos
- **THEN** el saldo vuelve a ocultarse y se emite `fin-visibility-change` con `detail.visible` falso

#### Scenario: Pestaña oculta
- **GIVEN** el saldo visible
- **WHEN** `document.visibilityState` pasa a "hidden"
- **THEN** el saldo vuelve a ocultarse

#### Scenario: Elemento desconectado
- **GIVEN** el saldo visible con un temporizador activo
- **WHEN** el elemento se elimina del DOM y se vuelve a insertar
- **THEN** el saldo está oculto y no queda ningún temporizador activo

#### Scenario: Sin tiempo límite
- **GIVEN** `reveal-timeout="0"`
- **WHEN** pasa tiempo con el saldo visible
- **THEN** el saldo permanece visible

### Requirement: Formato y signo del saldo
El saldo visible SHALL formatearse con `money-format`, y un saldo negativo MUST mostrarse con signo y no depender solo del color.

#### Scenario: Saldo negativo
- **GIVEN** `balance="-150000"`
- **WHEN** el saldo es visible
- **THEN** el texto muestra el signo negativo

### Requirement: Tipo de cuenta y etiquetas
La tarjeta SHALL mostrar el tipo de cuenta con una etiqueta traducida (`fin-account-card.type-savings`, `type-checking`, `type-credit-card`, `type-other`) y la etiqueta del saldo `fin-account-card.balance-label` ("Saldo disponible") o `fin-account-card.credit-label` ("Cupo disponible") para tarjetas de crédito.

#### Scenario: Cuenta de ahorros en español
- **GIVEN** `type="savings"` e idioma `es`
- **WHEN** se renderiza la tarjeta
- **THEN** muestra "Cuenta de ahorros" y "Saldo disponible"

### Requirement: Nombre accesible resumido
La tarjeta SHALL exponer un nombre accesible que combine nombre, tipo, últimos cuatro dígitos y estado del saldo, sin revelar el saldo cuando está oculto.

#### Scenario: Anuncio con saldo oculto
- **WHEN** un lector de pantalla recorre la tarjeta con el saldo oculto
- **THEN** anuncia nombre, tipo, "terminada en 4821" y "saldo oculto"

### Requirement: Modo seleccionable
Con `selectable` la tarjeta SHALL exponer un control de selección con `aria-pressed` operable por clic, Enter y Espacio que emite `fin-selected-change` con `detail.selected`, sin anidar controles interactivos, y el botón de saldo MUST operar de forma independiente sin cambiar la selección.

#### Scenario: Seleccionar
- **GIVEN** una tarjeta `selectable`
- **WHEN** la persona la activa con el teclado
- **THEN** `selected` pasa a verdadero y se emite `fin-selected-change` con `detail.selected` verdadero

#### Scenario: Revelar sin seleccionar
- **GIVEN** una tarjeta `selectable` no seleccionada
- **WHEN** la persona activa el botón de mostrar saldo
- **THEN** el saldo se muestra y la tarjeta sigue sin seleccionar

#### Scenario: Selección controlada
- **WHEN** el consumidor asigna `selected` por propiedad
- **THEN** la tarjeta refleja el estado visual y `aria-pressed` sin emitir `fin-selected-change`

### Requirement: Estado de carga
Con `loading` la tarjeta SHALL mostrar un esqueleto en lugar de los datos, exponer `aria-busy="true"` y no permitir revelar ni seleccionar.

#### Scenario: Tarjeta cargando
- **WHEN** `loading` está activo
- **THEN** no se muestran nombre, número ni saldo y los controles están inactivos

### Requirement: Apariencia tematizable y accesible
La tarjeta SHALL usar solo tokens semánticos, cumplir contraste AA en tema claro y oscuro, mostrar foco visible y adaptarse a anchos móviles sin desbordar.

#### Scenario: Tema oscuro
- **GIVEN** `data-fin-theme="dark"`
- **WHEN** se renderiza la tarjeta en sus estados oculto, visible y seleccionado
- **THEN** los pares de texto/fondo cumplen contraste de al menos 4.5:1

### Requirement: Mensajes i18n de la tarjeta
La tarjeta SHALL definir en `es` y `en` las claves `fin-account-card.show-balance`, `hide-balance`, `balance-hidden`, `balance-shown`, `ending-in` (con `{last4}`), `balance-label`, `credit-label` y los cuatro tipos de cuenta.

#### Scenario: Botón en inglés
- **GIVEN** idioma `en` y saldo oculto
- **WHEN** se renderiza la tarjeta
- **THEN** el botón tiene el nombre accesible "Show balance"
