import { expect, describe, it } from 'vitest';
import { getContrastRatio, getTokenValue } from './helpers/tokens.js';

/**
 * WCAG 2.1 AA thresholds used by the token palette.
 */
const AA_NORMAL_TEXT = 4.5;
const AA_UI_COMPONENT = 3;

/**
 * Color pairs that MUST meet WCAG 2.1 AA in each theme.
 * `minimum` is 4.5 for normal text and 3 for large text and UI components.
 */
const CONTRAST_PAIRS = [
  {
    label: 'text on surface',
    fg: '--fin-color-text',
    bg: '--fin-color-surface',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'subtle text on surface',
    fg: '--fin-color-text-subtle',
    bg: '--fin-color-surface',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'primary text on primary',
    fg: '--fin-color-primary-text',
    bg: '--fin-color-primary',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'hint text on surface',
    fg: '--fin-color-hint',
    bg: '--fin-color-surface',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'error text on surface',
    fg: '--fin-color-error-text',
    bg: '--fin-color-surface',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'success text on surface',
    fg: '--fin-color-success-text',
    bg: '--fin-color-surface',
    minimum: AA_NORMAL_TEXT,
  },
  {
    label: 'border on surface',
    fg: '--fin-color-border',
    bg: '--fin-color-surface',
    minimum: AA_UI_COMPONENT,
  },
  {
    label: 'error border on surface',
    fg: '--fin-color-error-border',
    bg: '--fin-color-surface',
    minimum: AA_UI_COMPONENT,
  },
  {
    label: 'success border on surface',
    fg: '--fin-color-success-border',
    bg: '--fin-color-surface',
    minimum: AA_UI_COMPONENT,
  },
  {
    label: 'focus ring on surface',
    fg: '--fin-focus-ring-color',
    bg: '--fin-color-surface',
    minimum: AA_UI_COMPONENT,
  },
];

describe('Design Tokens WCAG 2.1 AA Contrast', () => {
  for (const theme of ['light', 'dark']) {
    describe(`${theme} theme`, () => {
      for (const pair of CONTRAST_PAIRS) {
        it(`${pair.label} meets ${pair.minimum}:1`, () => {
          const foreground = getTokenValue(pair.fg, theme);
          const background = getTokenValue(pair.bg, theme);
          const ratio = getContrastRatio(foreground, background);
          expect(
            ratio,
            `${pair.fg} (${foreground}) on ${pair.bg} (${background}) is ${ratio.toFixed(2)}:1 in the ${theme} theme`
          ).toBeGreaterThanOrEqual(pair.minimum);
        });
      }
    });
  }

  describe('both themes are actually different', () => {
    it('defines a distinct surface color per theme', () => {
      expect(getTokenValue('--fin-color-surface', 'light')).not.toBe(
        getTokenValue('--fin-color-surface', 'dark')
      );
    });
  });

  it('guard: the ratio calculation fails a deliberately degraded pair', () => {
    expect(getContrastRatio('#cccccc', '#ffffff')).toBeLessThan(AA_NORMAL_TEXT);
  });
});
