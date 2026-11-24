import '../../src/styles/tokens.scss';

/**
 * Resolves a CSS custom property for a given theme by reading computed styles.
 *
 * @param {string} tokenName Custom property name, e.g. `--fin-color-text`.
 * @param {'light'|'dark'} theme Theme to resolve the token against.
 * @returns {string} Normalized `rgb(...)` color or raw value.
 */
export function getTokenValue(tokenName, theme) {
  const probe = document.createElement('div');
  probe.setAttribute('data-fin-theme', theme);
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).getPropertyValue(tokenName).trim();
  probe.remove();
  return toRgb(value);
}

/**
 * Normalizes hex colors to `rgb(r, g, b)` and leaves other values untouched.
 *
 * @param {string} value
 * @returns {string}
 */
export function toRgb(value) {
  if (!value.startsWith('#')) {
    return value;
  }
  const [r, g, b] = hexToRgb(value);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Converts a hex color string (#rgb or #rrggbb) to an [r, g, b] tuple.
 *
 * @param {string} hex
 * @returns {[number, number, number]}
 */
export function hexToRgb(hex) {
  let cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    cleaned = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(cleaned, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Parses an `rgb(r, g, b)` or hex color into an [r, g, b] tuple.
 *
 * @param {string} color
 * @returns {[number, number, number]}
 */
export function parseRgb(color) {
  if (color.startsWith('#')) {
    return hexToRgb(color);
  }
  const match = color.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!match) {
    throw new Error(`Unsupported color format: ${color}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Calculates the WCAG 2.1 relative luminance of a color.
 *
 * @param {string} color
 * @returns {number}
 */
export function getLuminance(color) {
  const [r, g, b] = parseRgb(color).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculates the WCAG 2.1 contrast ratio between two colors.
 *
 * @param {string} color1
 * @param {string} color2
 * @returns {number}
 */
export function getContrastRatio(color1, color2) {
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Waits for one paint frame so injected stylesheets are applied.
 *
 * @returns {Promise<void>}
 */
export function waitForStyles() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}
