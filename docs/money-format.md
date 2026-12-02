# Money formatting

`src/core/format/money.js` centralizes how fin-elements formats, interprets and
masks monetary values. It is built on `Intl`, so separators, symbols and decimal
digits follow the locale and currency instead of local tables.

## Defaults and configuration

Formatting uses `es-CO` and `COP` by default, independently from the language of
the messages: the interface can be in English while amounts stay in Colombian
pesos.

```javascript
import { formatMoney, setFormatDefaults, getFormatConfig } from 'fin-elements';

formatMoney(1250000); // "$ 1.250.000"

setFormatDefaults({ locale: 'en-US', currency: 'USD' });
formatMoney(1250.5); // "$1,250.50"

getFormatConfig(); // { locale: 'en-US', currency: 'USD' }
```

Priority is: the `locale` and `currency` options passed to the function (which
components expose as properties), then the global configuration, then the
library defaults. An invalid locale or currency falls back to the defaults and
logs a warning in development.

```javascript
formatMoney(1250, { locale: 'es-CO', currency: 'COP' }); // "$ 1.250"
```

Decimal places come from `Intl` for the currency: 0 for COP and 2 for USD.

## Interpreting typed or pasted text

`parseMoney` returns a normalized decimal string and a number, or an invalid
result. It accepts the currency symbol, spaces (including non-breaking spaces),
the locale grouping separator and the locale decimal separator.

```javascript
import { parseMoney } from 'fin-elements';

parseMoney('$ 1.250.000'); // { valid: true, value: '1250000', numericValue: 1250000 }
parseMoney('12a3'); // { valid: true, value: '123', numericValue: 123 }
parseMoney('-500'); // { valid: false }
parseMoney('abc'); // { valid: false }
```

### Separator ambiguity

Interpretation follows the locale strictly and never guesses. Pasting
`"1,250.50"` in an `es-CO` field is invalid, because `,` is the decimal separator
there and `.` groups thousands. The alternative — trying both conventions — would
silently turn a value into a different amount. Use a field configured for the
locale the text came from instead.

Negative amounts are rejected: amount fields represent positive transfers. A
leading minus sign makes the result invalid rather than being dropped, so the
user sees a validation error instead of a silently changed amount.

Values above `Number.MAX_SAFE_INTEGER` are rejected. The internal value stays a
decimal string (`"1250000.5"`) and is converted to a number only for comparisons,
so no precision is lost while typing.

## Masking account numbers

```javascript
import { maskAccountNumber } from 'fin-elements';

maskAccountNumber('1234567890124821'); // "•••• 4821"
maskAccountNumber('1234'); // "••••"
```

Only the last four digits are kept, and a number shorter than five digits is
fully masked. The hidden digits are never part of the result, so a component can
put the masked value in the DOM while the full number stays in a property.

## Writing a component on top of it

`fin-amount-input` extends `fin-input` and implements its `formatValue` and
`parseValue` hooks with `formatMoney` and `parseMoney`. The same two functions are
what a future transaction list uses to render signed amounts.
