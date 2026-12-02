/**
 * Minimal inline SVG icons.
 *
 * Kept as Lit templates instead of an icon dependency: fewer bytes, no runtime
 * dependency, and every icon is themeable through `currentColor`.
 */

import { svg } from 'lit';

const strokeProps = svg`fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;

/** @returns {import('lit').TemplateResult} */
export const infoIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <path d="M12 8h.01" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const successIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const warningIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <path d="M12 3.5 22 20H2L12 3.5Z" />
    <path d="M12 9v5" />
    <path d="M12 17h.01" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const errorIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v6" />
    <path d="M12 16h.01" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const closeIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <path d="m6 6 12 12" />
    <path d="m18 6-12 12" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const eyeIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
`;

/** @returns {import('lit').TemplateResult} */
export const eyeOffIcon = svg`
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${strokeProps}>
    <path d="M4 4l16 16" />
    <path d="M9.9 5.2A9.9 9.9 0 0 1 12 5c6 0 9.5 6 9.5 6a15 15 0 0 1-2.4 3.1" />
    <path d="M6.2 7.7A15.6 15.6 0 0 0 2.5 11s3.5 6 9.5 6a9.4 9.4 0 0 0 3-.5" />
    <path d="M10.1 10.1a2.5 2.5 0 0 0 3.5 3.5" />
  </svg>
`;
