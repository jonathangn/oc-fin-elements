import js from '@eslint/js';
import litPlugin from 'eslint-plugin-lit';
import wcPlugin from 'eslint-plugin-wc';
import jsdocPlugin from 'eslint-plugin-jsdoc';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';

export default [
  js.configs.recommended,
  litPlugin.configs['flat/recommended'],
  wcPlugin.configs['flat/recommended'],
  jsdocPlugin.configs['flat/recommended'],
  prettierConfig,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2022,
        ...globals.node,
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'jsdoc/require-jsdoc': [
        'warn',
        {
          publicOnly: true,
          require: {
            ClassDeclaration: true,
            MethodDefinition: true,
          },
        },
      ],
      // Tags read by @custom-elements-manifest/analyzer to build custom-elements.json.
      'jsdoc/check-tag-names': [
        'warn',
        {
          definedTags: [
            'tag',
            'customElement',
            'slot',
            'csspart',
            'cssproperty',
            'attribute',
            'fires',
            'summary',
          ],
        },
      ],
      'jsdoc/tag-lines': ['warn', 'any', { startLines: 1 }],
      'jsdoc/no-undefined-types': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'lit/no-legacy-template-syntax': 'error',
      'lit/no-invalid-html': 'error',
      'wc/no-self-class': 'error',
    },
  },
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'node_modules/**',
      'storybook-static/**',
      '.pnpm-store/**',
      '*.config.js',
    ],
  },
];
