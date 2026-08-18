import { defineConfig } from 'oxlint';
import native from 'oxlint-config-universe/native';

/**
 * Spiegelt `expo-module-scripts/oxlint.config.base` aus diesem Repository.
 * Die App liegt bewusst außerhalb der pnpm-Workspaces und hat eigene
 * Abhängigkeiten, kann die geteilte Basis also nicht importieren — die Regeln
 * sind deshalb hier wiederholt statt geerbt.
 */
export default defineConfig({
  extends: [native],
  // oxlint erbt `ignorePatterns` nicht über `extends`.
  ignorePatterns: ['**/node_modules/**', '**/dist/**', '**/.expo/**', '**/build/**'],
  overrides: [
    {
      files: ['**/__tests__/**'],
      env: { node: true },
      globals: { __DEV__: 'writable' },
      rules: {
        'no-import-assign': 'off',
        'no-multi-assign': 'off',
        'no-new': 'off',
        'no-useless-constructor': 'off',
        'no-useless-escape': 'off',
        'react/jsx-key': 'off',
        'prefer-promise-reject-errors': 'off',
      },
    },
    {
      files: ['tools/**', 'artifact/**', '*.config.mjs', '*.config.js'],
      env: { node: true },
    },
    {
      files: ['**/*.ts', '**/*.tsx', '**/*.d.ts'],
      rules: {
        // Von TypeScript selbst abgedeckt.
        'no-redeclare': 'off',
        'typescript/no-redeclare': 'off',
        'no-unused-expressions': 'off',
        'typescript/no-unused-expressions': 'off',
        'no-unused-vars': 'off',
        'typescript/no-unused-vars': 'off',
        'no-useless-return': 'off',
        'no-dupe-class-members': 'off',
      },
    },
  ],
  rules: {
    curly: 'off',
    'no-useless-computed-key': 'off',
    'unicorn/prefer-string-starts-ends-with': 'off',
    'react/jsx-curly-brace-presence': [
      'warn',
      { props: 'never', children: 'never', propElementValues: 'always' },
    ],
  },
});
