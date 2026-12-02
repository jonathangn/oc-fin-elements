# Using fin-elements in Open Cells

`fin-elements` works in any page without a framework. In an Open Cells
application you get two extras: translated texts managed by the app, and the
usual pattern of pages connecting channels to component properties.

## Components are presentational

No component imports `@open-cells/core` or knows about channels. They receive
data through properties and emit `fin-*` events. The page does the wiring, which
keeps the components usable outside Open Cells.

```javascript
// my-page.js
import { PageController } from '@open-cells/page-controller';
import 'fin-elements/fin-amount-input';
import 'fin-elements/fin-account-card';

export class MyPage extends PageController {
  static properties = { balance: { type: String }, max: { type: String } };

  constructor() {
    super();
    this.balance = '2350000';
    this.max = '500000';
    this.addEventListener('fin-input', (event) => {
      this.amount = event.detail.numericValue;
    });
  }
}
```

```html
<fin-account-card
  name="Cuenta de ahorros"
  type="savings"
  number="1234567890124821"
  balance="${this.balance}"
></fin-account-card>

<fin-amount-input
  label="Monto a transferir"
  name="amount"
  max="${this.max}"
  currency="COP"
  locale="es-CO"
></fin-amount-input>
```

## Translating the library texts

The library ships `es` and `en` catalogs. To let the application own those texts,
activate the optional adapter:

```javascript
import 'fin-elements/open-cells';
```

It registers a resolver backed by `@open-cells/localize`. Lookups use qualified
keys, so your app resources look like this:

```json
{
  "es": {
    "fin-elements.fin-button.loading": "Procesando tu pago",
    "fin-elements.fin-input.show-password": "Ver contraseña"
  }
}
```

A key the app does not define returns `null`, and the component falls back to its
own default. The adapter **never loads resources**: fetching texts belongs to the
app, as the Open Cells documentation states.

`@open-cells/localize` is an optional peer dependency. The core works without it;
only the `fin-elements/open-cells` entry point needs it installed.

### Including the library catalog

The build publishes every key in `dist/locales/locales.json` (also exported as
`fin-elements/locales.json`) in the `language → key → text` shape localize uses.
You can include it in one of two ways.

**Merge it into the app bundle** so there is a single request:

```javascript
import finElementsLocales from 'fin-elements/locales.json' with { type: 'json' };

const resources = {
  es: { ...appLocales.es, ...finElementsLocales.es },
  en: { ...appLocales.en, ...finElementsLocales.en },
};
```

Order matters: put the library catalog first if you want the app texts to win.

**Or load it as a second file** with `setUrl` and `setUseBundles(true)`:

```javascript
import { setUrl, setUseBundles, requestResources } from '@open-cells/localize';

setUrl('locales/locales.json');
setUseBundles(true);
await requestResources();
// Copy the library file to that location in your build, or fetch it yourself
// and merge it before calling requestResources.
```

## Language changes

Components resolve their language from the closest `lang` attribute, then
`<html lang>`. `setLang()` from localize updates `<html lang>`, so components
re-render automatically. The adapter also listens for
`app-localize-resources-loaded` and `app-localize-status-change` to re-render when
resources arrive.

## Sensitive data

`fin-account-card` masks the account number and hides the balance by default. The
full number and the hidden balance are never written to the DOM, so page
screenshots, DOM inspection and assistive technology do not expose them. This is
a presentation-layer protection: real protection belongs to your backend.

## A login, a movement list and a transfer flow

The three flow components are presentational too: the page owns the data, the
channel calls and the current step. `fin-stepper` is controlled, so the router or
the page state stays the single source of truth.

```javascript
// login-page.js
import { PageController } from '@open-cells/page-controller';
import 'fin-elements/fin-otp-input';

export class LoginPage extends PageController {
  static properties = { error: { type: String } };

  constructor() {
    super();
    this.error = '';
    this.addEventListener('fin-complete', async (event) => {
      const accepted = await this.channels.verifyOtp.publish(event.detail.value);
      if (!accepted) {
        this.error = 'Código incorrecto';
        event.target.clear();
      }
    });
  }
}
```

```html
<fin-otp-input
  label="Código de verificación"
  name="otp"
  required
  error="${this.error}"
></fin-otp-input>
```

`clear()` empties the code, drops the component's own error and returns focus, so
a rejected code never leaves the person hunting for the field.

```javascript
// dashboard-page.js
import { PageController } from '@open-cells/page-controller';
import 'fin-elements/fin-transaction-list';

export class DashboardPage extends PageController {
  static properties = {
    transactions: { type: Array },
    loading: { type: Boolean },
    error: { type: String },
  };

  constructor() {
    super();
    this.transactions = [];
    this.loading = true;
    this.error = '';
    this.load();
    this.addEventListener('fin-transaction-select', (event) => {
      this.channels.openMovement.publish(event.detail.transaction.id);
    });
    this.addEventListener('fin-retry', () => this.load());
  }
}
```

```html
<fin-transaction-list
  .transactions="${this.transactions}"
  ?loading="${this.loading}"
  error="${this.error}"
  selectable
></fin-transaction-list>
```

`error` is text the page already translated; the component does not know your
error codes. Loading, error and empty are exclusive states, and the list never
shows stale movements while an error is present.

```html
<fin-stepper .steps="${this.steps}" current="${this.current}"></fin-stepper>
```

Assigning `current` is the only thing that moves the flow: activating a completed
step emits `fin-step-select` with `{ index, id }`, and the page decides whether to
go back.
