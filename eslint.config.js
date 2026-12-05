import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'
import globals from 'globals'

export default tseslint.config(
  {
    ignores: ['dist', 'node_modules', 'web-ext-artifacts'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.webextensions,
        browser: 'readonly',
      },
    },
  },
  {
    // Production code: it is bundled into the extension, the test helpers must not end up there.
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.test.ts', 'src/test/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^vitest(/|$)|(^|/)test/',
              message: 'Test code: importing it from production code would bundle it into the extension.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.ts'],
    rules: {
      // Only static imports are checked: `await import('./content')` stays allowed.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^\\./(background|content|options)$',
              message:
                'Entry script: it runs at import. Use `await import()` inside the test, so that each test gets a fresh script after the setup resets the modules.',
            },
          ],
        },
      ],
      // An imported `browser` shadows the global, so only the global is reported.
      'no-restricted-globals': [
        'error',
        {
          name: 'browser',
          message:
            "Use `import { browser } from './test/setup'`: the global has the type of the real API, so the mock's helpers (`data`, `fire()`) do not typecheck.",
        },
      ],
    },
  },
)
