# money-format Specification

## Purpose
Centralizar el formato, la interpretación y la configuración de montos y números de cuenta para que todos los componentes financieros muestren y lean valores de forma consistente con `Intl`.

## Requirements

### Requirement: Valores por defecto de formato
El sistema SHALL usar `es-CO` como locale y `COP` como moneda por defecto para formatear montos, independientemente del idioma de los mensajes.

#### Scenario: Formato por defecto
- **WHEN** se formatea 1250000 sin configuración
- **THEN** el resultado usa el formato de moneda COP de `es-CO` (separador de miles y símbolo de moneda), sin decimales

### Requirement: Configuración global y por componente
El sistema SHALL permitir cambiar locale y moneda de forma global y sobrescribirlos por componente con las propiedades `locale` y `currency`, con prioridad: propiedad del componente, configuración global, valores por defecto.

#### Scenario: Configuración global
- **GIVEN** una configuración global con locale `en-US` y moneda `USD`
- **WHEN** un componente sin propiedades propias formatea 1250.5
- **THEN** muestra el monto en formato de dólares de `en-US`

#### Scenario: Propiedad del componente
- **GIVEN** la misma configuración global
- **WHEN** un componente tiene `currency="COP"` y `locale="es-CO"`
- **THEN** formatea con COP y `es-CO`

### Requirement: Decimales según la moneda
El formato SHALL usar los decimales que define `Intl` para la moneda (por ejemplo, 0 para COP y 2 para USD), sin errores de redondeo visibles.

#### Scenario: Moneda con decimales
- **WHEN** se formatea 10.5 con moneda USD
- **THEN** el resultado muestra dos decimales

### Requirement: Interpretación de texto de monto
El sistema SHALL convertir texto escrito o pegado a un valor numérico según el locale, aceptando símbolo de moneda, separadores de miles y espacios, y MUST devolver un resultado inválido, no un número, cuando el texto no sea interpretable.

#### Scenario: Texto pegado con símbolo
- **GIVEN** el locale `es-CO`
- **WHEN** se interpreta el texto "$ 1.250.000"
- **THEN** el valor es 1250000

#### Scenario: Texto no interpretable
- **WHEN** se interpreta el texto "12a3"
- **THEN** el resultado es inválido

#### Scenario: Monto negativo
- **WHEN** se interpreta el texto "-500"
- **THEN** el resultado es inválido para campos de monto

### Requirement: Representación sin pérdida de precisión
El valor interno SHALL conservarse como cadena decimal normalizada (por ejemplo "1250000.5") y convertirse a número solo para comparaciones, y MUST rechazar valores fuera del rango seguro de enteros.

#### Scenario: Valor demasiado grande
- **WHEN** se interpreta un monto que supera el máximo entero seguro de JavaScript
- **THEN** el resultado es inválido

### Requirement: Enmascarado de número de cuenta
El sistema SHALL enmascarar números de cuenta mostrando solo los últimos cuatro dígitos con un patrón fijo de puntos (por ejemplo "•••• 4821"), y MUST NOT incluir los dígitos ocultos en el DOM.

#### Scenario: Número largo
- **WHEN** se enmascara "1234567890124821"
- **THEN** el resultado es "•••• 4821"

#### Scenario: Número corto
- **WHEN** se enmascara un número de menos de cuatro dígitos
- **THEN** el resultado oculta todos los dígitos con el patrón de puntos

### Requirement: Locale inválido
Si el locale o la moneda configurados no son válidos para `Intl`, el sistema SHALL usar los valores por defecto y registrar una advertencia en modo desarrollo.

#### Scenario: Moneda inexistente
- **WHEN** se configura la moneda "XXXX"
- **THEN** el formato usa COP y se registra una advertencia
