# Date formatting

`src/core/format/date.js` formats dates and builds day group labels with `Intl`,
without adding a date library.

## Calendar dates versus dates with time

The distinction matters and the module treats the two differently:

- **Calendar date** (`"2026-03-03"`): a day, not an instant. It is built with
  `Date.UTC` and formatted with `timeZone: 'UTC'`, so the shown day is the same in
  every time zone. A browser in Los Angeles must not show March 2nd.
- **Date with time** (`"2026-03-04T03:30:00Z"`): an instant. It is converted to
  the requested `timeZone`, or the browser one, before reading the day and time.

```javascript
import { formatDate, dayKey, formatTime } from 'fin-elements';

formatDate('2026-03-03'); // "3 de marzo de 2026"
formatDate('2026-03-03', { locale: 'en-US' }); // "March 3, 2026"

formatDate('2026-03-04T03:30:00Z', { timeZone: 'America/Bogota' }); // "3 de marzo de 2026"
formatTime('2026-03-04T03:30:00Z', { timeZone: 'America/Bogota', locale: 'en-US' }); // "10:30 PM"

dayKey('2026-03-03'); // "2026-03-03"
dayKey('2026-03-04T03:30:00Z', { timeZone: 'America/Bogota' }); // "2026-03-03"
```

Impossible calendar dates such as `"2026-02-31"` are rejected instead of rolling
over into March.

## Day group labels

`groupLabel` returns "Hoy" / "Ayer" for the current and previous day and the long
date for anything older, using `Intl.RelativeTimeFormat` with `numeric: 'auto'`.
There are no hardcoded day names.

```javascript
import { groupLabel } from 'fin-elements';

groupLabel('2026-03-03'); // "Hoy" when the clock says it is 2026-03-03
groupLabel('2026-03-02'); // "Ayer"
groupLabel('2026-02-10'); // "10 de febrero de 2026"
```

## Injectable clock

"Today" depends on the clock, so it is replaceable. Tests pin it to a fixed
instant and never depend on the real date:

```javascript
import { setClock, groupLabel } from 'fin-elements';

setClock(() => new Date('2026-03-03T15:00:00Z'));
groupLabel('2026-03-03'); // "Hoy"

setClock(); // back to the real clock
```

Pass the same `timeZone` to `groupLabel` that the list uses, so "today" is
computed in the same zone as the rows.

## Signed amounts

`formatSignedMoney` wraps `formatMoney` with `signDisplay: 'exceptZero'`, so
income shows a `+` and expenses keep their minus sign. `formatMoney` gained this
option as an additive change; without it the previous output is unchanged.

```javascript
import { formatSignedMoney } from 'fin-elements';

formatSignedMoney(120000); // "+$ 120.000"
formatSignedMoney(-85000); // "-$ 85.000"
```

## Invalid input

An uninterpretable date returns an empty string and logs a warning in
development. It never throws, so a list can render a placeholder instead of
breaking.
