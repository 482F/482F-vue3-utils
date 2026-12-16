import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import eslintComment from 'eslint-plugin-eslint-comments'
import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfig([
  tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    plugins: {
      'eslint-comments': eslintComment,
    },
    rules: {
      'eslint-comments/require-description': ['error', { ignore: [] }],
    },
  },
  ...pluginVue.configs['flat/recommended'],
  ...vueTsEslintConfig(),
  skipFormatting,
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/no-empty-object-type': ['off'],
      '@typescript-eslint/no-explicit-any': ['off'],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      // 汎用のライブラリなので、利用側のパッケージに依存しない (CLAUDE.md の「規約」)
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@(nomie|pinipi)(/|$)',
              message: '利用側のパッケージを import しない。',
            },
          ],
        },
      ],
    },
  },
  // 捨てた Promise の reject は、気づかれずに消える。捨てるときは、その場で .catch で受け取る (void も通さない)
  {
    files: [
      'src/**/*.{ts,vue}',
      '.storybook/**/*.ts',
      'vite.config.ts',
      'vitest.config.ts',
      'vitest.browser.setup.ts',
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': [
        'error',
        { ignoreVoid: false },
      ],
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },
  globalIgnores(['**/*.d.ts', 'storybook-static/', '!.storybook']),
])
