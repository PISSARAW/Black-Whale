import { fixedParameters } from './scripts/fixed-parameters.mjs'
import js from '@eslint/js'
import globals from 'globals'
import svelte from 'eslint-plugin-svelte'
import svelteParser from 'svelte-eslint-parser'
import tseslint from 'typescript-eslint'

/**
 * One flat config for the whole monorepo, run from the root with `pnpm lint`.
 *
 * Type-aware rules are off *by default* and on where they earn their keep: the
 * package sources and the two servers, which is what ADR-001 §2.4 asks for.
 * They cost a project service — the reason they were off everywhere — so the
 * `lint` script runs `svelte-kit sync` first, the same way `typecheck` does,
 * and the scope below is deliberately narrow: the `.svelte` files and the
 * route modules stay on the syntactic pass, where they are fast.
 *
 * Everywhere else `pnpm typecheck` covers what types can prove and this catches
 * what they cannot.
 */
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.svelte-kit/**',
      'apps/*/.svelte-kit-e2e-*/**',
      'apps/*/build-e2e-*/**',
      '**/.turbo/**',
      '**/*.tsbuildinfo',
      'apps/*/vite.config.ts.timestamp-*.mjs',
      'packages/database/prisma/migrations/**',
      // Render exports and their Vite dependency caches are generated artifacts.
      'output/**',
      'apps/*/output/**',
      // Scratch checkouts and a holding pen for deletions: copies of the tree,
      // not the tree. Linting them reports every finding twice and holds the
      // whole repo red on code nobody is editing.
      '.claude/**',
      '_to_delete/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // The offline renderers run directly in Node's CommonJS loader.
    files: ['apps/web/demos/**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },

  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      // The view layer still leans on `any` where load functions hand untyped
      // rows to components. It stays a warning there — see the packages
      // override below, where it is an error and the count is zero.
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      // Logging on a public page is a defect, not a style preference. warn and
      // error stay allowed: they go to an operator, not to a visitor.
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': 'error',

      // A file past five hundred lines is holding more than one subject; the
      // second one is always easier to find from its own file than from a
      // heading two thousand lines down. ADR-002 counts *raw* lines, blanks and
      // comments included: what makes a file unopenable is its length on
      // screen, not the share of it the parser calls code, and a bound that
      // discounts prose is a bound that can be paid off in comments.
      'max-lines': ['error', { max: 500, skipBlankLines: false, skipComments: false }],

      // No emoji in the interface. They render differently on every platform,
      // read as a different register from the rest of the copy, and are not
      // translatable — a pictograph says whatever the reader's font decides.
      // The typographic marks the design already uses (✓ ◉ ◐ ★ ♩) are not
      // affected: this bans the colour pictograph blocks only.
      'no-misleading-character-class': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/[\\u{1F000}-\\u{1FAFF}\\u{FE0F}\\u{1F1E6}-\\u{1F1FF}]/u]',
          message: 'No emoji in the interface — say it in words, or use a typographic mark.',
        },
        {
          selector:
            'TemplateElement[value.raw=/[\\u{1F000}-\\u{1FAFF}\\u{FE0F}\\u{1F1E6}-\\u{1F1FF}]/u]',
          message: 'No emoji in the interface — say it in words, or use a typographic mark.',
        },
      ],

      // Past three parameters a call site stops being readable at the call
      // site: `f(a, b, true, null, 3)` says nothing about what those are, and
      // adding an argument silently changes the meaning of every existing
      // call. Take an object — named fields at the call site, and a new field
      // is additive rather than positional. When the object turns out to have
      // behaviour attached, that object wants to be a class.
      'max-params': ['error', 3],
    },
  },

  {
    files: ['**/*.svelte'],
    extends: [...svelte.configs.recommended],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
    rules: {
      // Svelte 5 runes assign to `$state` bindings that ESLint reads as unused.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^(_|\\$\\$)', caughtErrors: 'none' },
      ],
      // `let x = $props()` and `let y = $derived(...)` are the documented rune
      // idiom; the compiler, not the source, does the reassignment. prefer-const
      // rewrites them to `const` en masse, which is noise rather than a fix.
      'prefer-const': 'off',

      // Markup text is a `SvelteText` node, not a `Literal`, so the ban above
      // does not reach `<p>x</p>`. Same rule, second door.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/[\\u{1F000}-\\u{1FAFF}\\u{FE0F}\\u{1F1E6}-\\u{1F1FF}]/u]',
          message: 'No emoji in the interface — say it in words, or use a typographic mark.',
        },
        {
          selector:
            'TemplateElement[value.raw=/[\\u{1F000}-\\u{1FAFF}\\u{FE0F}\\u{1F1E6}-\\u{1F1FF}]/u]',
          message: 'No emoji in the interface — say it in words, or use a typographic mark.',
        },
        {
          selector: 'SvelteText[value=/[\\u{1F000}-\\u{1FAFF}\\u{FE0F}\\u{1F1E6}-\\u{1F1FF}]/u]',
          message: 'No emoji in the interface — say it in words, or use a typographic mark.',
        },
      ],

      // Neither app configures `paths.base`: both are served at the root of
      // their own host, so resolve() is the identity function here. Turn this
      // back on if a base path is ever introduced.
      'svelte/no-navigation-without-resolve': 'off',
    },
  },

  {
    // The domain and the engines are typed end to end and stay that way: `any`
    // there erases checking for every caller downstream.
    files: ['packages/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  {
    // Where a promise going unawaited is a defect rather than a style: the
    // engines, the compiler, and both servers. All three rules answer zero
    // today, which is the point — they were disabled on a heavily asynchronous
    // codebase that happened to be correct, and nothing was holding it there.
    //
    // A floating promise in a loader is a page that renders before its data
    // arrives, or an error that reaches no `handleError` and so no log line; a
    // misused one is an `async` function handed to something that expects a
    // synchronous callback and silently drops what it returns.
    files: [
      'packages/*/src/**/*.ts',
      'apps/web/src/lib/server/**/*.ts',
      'apps/admin/src/lib/server/**/*.ts',
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },

  {
    // Include the standalone atlas, the UI fixtures and the film modules they exercise.
    files: [
      'apps/*/*.{ts,js,mjs,cjs,mts,cts,svelte}',
      'apps/*/{src,static,ui-tests,scripts,bench,build-tools}/**/*.{ts,js,mjs,cjs,mts,cts,svelte}',
      'apps/web/demos/{cover-0,fighting-showcase,fighting-camera-showcase,fighting-combo-edit}/**/*.{ts,js,mjs,cjs,svelte}',
      '{packages,scripts,tests}/**/*.{ts,js,mjs,cjs,mts,cts,svelte}',
    ],
    plugins: { architecture: { rules: { 'fixed-parameters': fixedParameters } } },
    rules: { complexity: ['error', 10], 'architecture/fixed-parameters': 'error' },
  },

  {
    // Seed, migration and measurement scripts are operator tools: reporting to
    // a terminal is what they are for.
    files: [
      'packages/database/**/*.{ts,mjs}',
      'packages/canon-compiler/src/cli/**/*.ts',
      'apps/*/bench/**/*.ts',
      'apps/*/scripts/**/*.{ts,mjs}',
      'apps/web/demos/**/*.{mjs,cjs}',
      'scripts/**/*.{ts,mjs}',
    ],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },

  {
    files: ['**/*.spec.ts', '**/*.test.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
)
