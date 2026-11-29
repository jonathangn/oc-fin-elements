/**
 * fin-elements
 * Open source Web Components library for banking/fintech UI.
 *
 * Importing this module registers every component. Individual components can be
 * imported with tree shaking through their own entry points, e.g.
 * `import 'fin-elements/fin-button'`.
 */

export { FinButton } from './components/fin-button/fin-button.js';
export { FinInput } from './components/fin-input/fin-input.js';
export { FinSelect } from './components/fin-select/fin-select.js';
export { FinAlert } from './components/fin-alert/fin-alert.js';
export { FinAmountInput } from './components/fin-amount-input/fin-amount-input.js';
export { FinAccountCard } from './components/fin-account-card/fin-account-card.js';
export { FinOtpInput } from './components/fin-otp-input/fin-otp-input.js';
export { FinTransactionList } from './components/fin-transaction-list/fin-transaction-list.js';
export { FinStepper } from './components/fin-stepper/fin-stepper.js';

export {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatMoney,
  getFormatConfig,
  getSeparators,
  maskAccountNumber,
  parseMoney,
  setFormatDefaults,
} from './core/format/money.js';

export {
  dayKey,
  formatDate,
  formatSignedMoney,
  formatTime,
  groupLabel,
  isCalendarDate,
  setClock,
} from './core/format/date.js';

export { FinFieldMixin, fieldStyles } from './core/field/fin-field-mixin.js';
export { FinMessages } from './core/i18n/messages-controller.js';
export { getLang, resolveLang, observeLang } from './core/i18n/lang.js';
export {
  setMessageResolver,
  getMessageResolver,
  notifyMessagesChange,
} from './core/i18n/resolver.js';
