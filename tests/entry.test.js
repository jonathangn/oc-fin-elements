import { describe, expect, it } from 'vitest';
import { FinAlert } from '../src/components/fin-alert/fin-alert.js';
import { FinAmountInput } from '../src/components/fin-amount-input/fin-amount-input.js';
import { FinAccountCard } from '../src/components/fin-account-card/fin-account-card.js';
import { FinButton } from '../src/components/fin-button/fin-button.js';
import { FinInput } from '../src/components/fin-input/fin-input.js';
import { FinOtpInput } from '../src/components/fin-otp-input/fin-otp-input.js';
import { FinSelect } from '../src/components/fin-select/fin-select.js';
import { FinStepper } from '../src/components/fin-stepper/fin-stepper.js';
import { FinTransactionList } from '../src/components/fin-transaction-list/fin-transaction-list.js';
import * as entry from '../src/index.js';

const TAGS = {
  'fin-button': FinButton,
  'fin-input': FinInput,
  'fin-select': FinSelect,
  'fin-alert': FinAlert,
  'fin-amount-input': FinAmountInput,
  'fin-account-card': FinAccountCard,
  'fin-otp-input': FinOtpInput,
  'fin-transaction-list': FinTransactionList,
  'fin-stepper': FinStepper,
};

describe('package entry point', () => {
  for (const [tag, constructor] of Object.entries(TAGS)) {
    it(`registers and exports ${tag}`, () => {
      expect(customElements.get(tag)).toBe(constructor);
      const exportedName = tag
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
      expect(entry[exportedName]).toBe(constructor);
    });
  }

  it('exports the shared building blocks', () => {
    expect(entry.FinFieldMixin).toBeTypeOf('function');
    expect(entry.FinMessages).toBeTypeOf('function');
    expect(entry.setMessageResolver).toBeTypeOf('function');
    expect(entry.getMessageResolver).toBeTypeOf('function');
    expect(entry.notifyMessagesChange).toBeTypeOf('function');
    expect(entry.getLang).toBeTypeOf('function');
    expect(entry.resolveLang).toBeTypeOf('function');
  });

  it('renders every registered tag after importing the entry point', async () => {
    document.body.innerHTML = '';
    for (const tag of Object.keys(TAGS)) {
      const el = document.createElement(tag);
      expect(el.constructor).toBe(TAGS[tag]);
      document.body.appendChild(el);
      await el.updateComplete;
      expect(el.shadowRoot).not.toBeNull();
    }
  });
});
