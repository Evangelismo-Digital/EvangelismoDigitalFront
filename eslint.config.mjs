import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import pluginQuery from '@tanstack/eslint-plugin-query'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  ...pluginQuery.configs['flat/recommended'],
  {
    settings: { react: { version: '19' } },
    rules: {
      // React Hook Form's register/watch: a known React Compiler false positive.
      'react-hooks/incompatible-library': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'no-duplicate-imports': 'error',
      'import/no-duplicates': 'error',
    },
  },
  {
    // Playwright fixtures take a `use` callback that is not React's `use`.
    files: ['e2e/**/*.ts', 'e2e-real/**/*.ts'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
  globalIgnores([
    '.next/**',
    '.next-e2e/**',
    '.next-lh/**',
    'out/**',
    'next-env.d.ts',
    'coverage/**',
    'reports/**',
    'playwright-report/**',
    'playwright-report-real/**',
    'test-results/**',
    'test-results-real/**',
    '.stryker-tmp/**',
  ]),
])
