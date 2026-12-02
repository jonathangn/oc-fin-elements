import { describe, expect, it } from 'vitest';
import { buildLocales, findParityIssues, qualifyKey } from '../src/core/i18n/catalog-utils.js';

describe('qualifyKey', () => {
  it('prefixes the key with the published package and component', () => {
    expect(qualifyKey('fin-button', 'loading')).toBe('fin-elements.fin-button.loading');
  });
});

describe('buildLocales', () => {
  const entries = [
    {
      component: 'fin-button',
      catalog: {
        es: { loading: 'Cargando', close: 'Cerrar' },
        en: { loading: 'Loading', close: 'Close' },
      },
    },
    {
      component: 'fin-alert',
      catalog: {
        es: { dismiss: 'Descartar' },
        en: { dismiss: 'Dismiss' },
      },
    },
  ];

  it('builds a language to qualified key to text map', () => {
    expect(buildLocales(entries)).toEqual({
      es: {
        'fin-elements.fin-alert.dismiss': 'Descartar',
        'fin-elements.fin-button.close': 'Cerrar',
        'fin-elements.fin-button.loading': 'Cargando',
      },
      en: {
        'fin-elements.fin-alert.dismiss': 'Dismiss',
        'fin-elements.fin-button.close': 'Close',
        'fin-elements.fin-button.loading': 'Loading',
      },
    });
  });

  it('returns an empty object without components', () => {
    expect(buildLocales([])).toEqual({});
  });
});

describe('findParityIssues', () => {
  it('reports no issues when every language has the same keys', () => {
    expect(
      findParityIssues([
        {
          component: 'fin-button',
          catalog: { es: { a: 'A' }, en: { a: 'A' } },
        },
      ])
    ).toEqual([]);
  });

  it('reports a key missing in one language', () => {
    const issues = findParityIssues([
      {
        component: 'fin-button',
        catalog: { es: { a: 'A', b: 'B' }, en: { a: 'A' } },
      },
    ]);
    expect(issues).toEqual(['fin-button: "b" is missing in "en"']);
  });
});
