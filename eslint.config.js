// Enhanced ESLint Configuration with Comprehensive Rules
import js from '@eslint/js';
import tsEslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import security from 'eslint-plugin-security';
import solid from 'eslint-plugin-solid';
import unicorn from 'eslint-plugin-unicorn';
import sonarjs from 'eslint-plugin-sonarjs';
import complexity from 'eslint-plugin-complexity';
import globals from 'globals';

// Import our custom Tailwind pattern enforcement
import tailwindPatternsPlugin from './eslint-plugin-tailwind-patterns.js';

export default [
  js.configs.recommended,

  // Base configuration for all files
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      solid,
      'tailwind-patterns': tailwindPatternsPlugin,
      import: importPlugin,
      'jsx-a11y': jsxA11y,
      security,
      unicorn,
      sonarjs,
      complexity,
    },
    rules: {
      // Core ESLint Rules
      ...solid.configs.recommended.rules,
      'no-unused-vars': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-alert': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq': ['error', 'always', { null: 'ignore' }],
      'curly': ['error', 'all'],
      'no-throw-literal': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'no-nested-ternary': 'error',
      'no-unneeded-ternary': 'error',
      'spaced-comment': ['error', 'always', { markers: ['/'] }],

      // Tailwind Pattern Enforcement
      ...tailwindPatternsPlugin.configs.recommended.rules,

      // Import/Export Rules (simplified for compatibility)
      'import/order': ['error', {
        groups: [
          'builtin',
          'external',
          'internal',
          'parent',
          'sibling',
          'index'
        ],
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true
        }
      }],
      'import/no-duplicates': 'error',
      'import/no-self-import': 'error',

      // Accessibility Rules (Critical for web apps)
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/anchor-has-content': 'error',
      'jsx-a11y/anchor-is-valid': 'error',
      'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/autocomplete-valid': 'error',
      'jsx-a11y/click-events-have-key-events': 'error',
      'jsx-a11y/control-has-associated-label': 'error',
      'jsx-a11y/heading-has-content': 'error',
      'jsx-a11y/iframe-has-title': 'error',
      'jsx-a11y/img-redundant-alt': 'error',
      'jsx-a11y/interactive-supports-focus': 'error',
      'jsx-a11y/label-has-associated-control': 'error',
      'jsx-a11y/media-has-caption': 'error',
      'jsx-a11y/mouse-events-have-key-events': 'error',
      'jsx-a11y/no-access-key': 'error',
      'jsx-a11y/no-autofocus': 'error',
      'jsx-a11y/no-distracting-elements': 'error',
      'jsx-a11y/no-interactive-element-to-noninteractive-role': 'error',
      'jsx-a11y/no-noninteractive-element-interactions': 'error',
      'jsx-a11y/no-noninteractive-element-to-interactive-role': 'error',
      'jsx-a11y/no-noninteractive-tabindex': 'error',
      'jsx-a11y/no-redundant-roles': 'error',
      'jsx-a11y/no-static-element-interactions': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'jsx-a11y/scope': 'error',
      'jsx-a11y/tabindex-no-positive': 'error',

      // Security Rules
      'security/detect-object-injection': 'error',
      'security/detect-non-literal-regexp': 'error',
      'security/detect-unsafe-regex': 'error',
      'security/detect-buffer-noassert': 'error',
      'security/detect-child-process': 'error',
      'security/detect-disable-mustache-escape': 'error',
      'security/detect-eval-with-expression': 'error',
      'security/detect-no-csrf-before-method-override': 'error',
      'security/detect-non-literal-fs-filename': 'error',
      'security/detect-non-literal-require': 'error',
      'security/detect-possible-timing-attacks': 'error',
      'security/detect-pseudoRandomBytes': 'error',

      // Unicorn Rules (Core stable rules only)
      'unicorn/better-regex': 'error',
      'unicorn/catch-error-name': 'error',
      'unicorn/new-for-builtins': 'error',
      'unicorn/no-abusive-eslint-disable': 'error',
      'unicorn/no-console-spaces': 'error',
      'unicorn/no-for-loop': 'error',
      'unicorn/no-hex-escape': 'error',
      'unicorn/no-new-buffer': 'error',
      'unicorn/number-literal-case': 'error',
      'unicorn/prefer-date-now': 'error',
      'unicorn/prefer-number-properties': 'error',
      'unicorn/prefer-spread': 'error',
      'unicorn/throw-new-error': 'error',

      // AI-SLOP Prevention Rules - Complexity & Cognitive Load
      'complexity': ['error', { max: 15 }],
      'max-depth': ['error', 5],
      'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
      'max-lines': ['error', { max: 500, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 6],
      'max-statements': ['error', 30],
      'max-nested-callbacks': ['error', 4],
      'max-len': ['error', { code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],

      // SonarJS Rules - Code Quality & Maintainability
      'sonarjs/cognitive-complexity': ['error', 20],
      'sonarjs/no-duplicate-string': ['error', { threshold: 5 }],
      'sonarjs/no-duplicated-branches': 'error',
      'sonarjs/no-identical-functions': 'error',
      'sonarjs/no-redundant-boolean': 'error',
      'sonarjs/no-redundant-jump': 'error',
      'sonarjs/no-same-line-conditional': 'error',
      'sonarjs/no-small-switch': 'error',
      'sonarjs/no-unused-collection': 'error',
      'sonarjs/no-use-of-empty-return-value': 'error',
      'sonarjs/prefer-immediate-return': 'error',
      'sonarjs/prefer-object-literal': 'error',
      'sonarjs/prefer-single-boolean-return': 'error',
      'sonarjs/prefer-while': 'error',

      // Custom SolidJS-specific rules
      'solid/components-return-once': 'error',
      'solid/event-handlers': 'error',
      'solid/imports': 'error',
      'solid/jsx-no-duplicate-props': 'error',
      'solid/jsx-no-script-url': 'error',
      'solid/jsx-no-undef': 'error',
      'solid/jsx-uses-vars': 'error',
      'solid/no-destructure': 'error',
      'solid/no-react-deps': 'error',
      'solid/no-react-specific-props': 'error',
      'solid/no-unknown-namespaces': 'error',
      'solid/prefer-for': 'error',
      'solid/reactivity': 'error',
      'solid/self-closing-comp': 'error',
      'solid/style-prop': 'error',

      // Core AI-SLOP Prevention Rules (most critical)
      'no-restricted-syntax': [
        'error',
        // Critical error handling patterns
        {
          selector: 'CatchClause',
          message: 'Try-catch blocks are not allowed. Use proper error handling patterns like Result types or explicit error returns instead.',
        },
        {
          selector: 'ThrowStatement',
          message: 'Avoid throw statements. Use Result types or explicit error returns for better error handling.',
        },
        {
          selector: 'TSAnyKeyword',
          message: 'The "any" type is not allowed. Use proper TypeScript types or "unknown" with type guards.',
        },
        // Critical chaining patterns
        {
          selector: 'LogicalExpression[operator="??"] LogicalExpression[operator="??"]',
          message: 'Chaining more than one nullish coalescing operator (??) is not allowed. Use intermediate variables or proper null checking.',
        },
        {
          selector: 'LogicalExpression[operator="||"] LogicalExpression[operator="||"]',
          message: 'Chaining more than one logical OR operator (||) is not allowed. Use intermediate variables or proper condition checking.',
        },
        {
          selector: 'ConditionalExpression ConditionalExpression',
          message: 'Nested ternary operators are not allowed. Use if-else statements or intermediate variables.',
        },
        // Critical security patterns
        {
          selector: 'CallExpression[callee.name="eval"]',
          message: 'eval() is not allowed. Use proper parsing or evaluation methods.',
        },
        {
          selector: 'CallExpression[callee.name="Function"]',
          message: 'Function constructor is not allowed. Use function declarations or expressions.',
        },
        {
          selector: 'CallExpression[callee.property.name="innerHTML"]',
          message: 'Avoid innerHTML for security. Use textContent or proper JSX rendering',
        },
        // Critical deprecated patterns
        {
          selector: 'CallExpression[callee.name="console.log"]',
          message: 'console.log is not allowed in production code. Use proper logging utilities.',
        },
        {
          selector: 'CallExpression[callee.name="alert"]',
          message: 'alert() is not allowed. Use proper UI components for user notifications.',
        },
        {
          selector: 'CallExpression[callee.name="document.write"]',
          message: 'document.write() is not allowed. Use proper DOM manipulation methods.',
        },
      ],

      // Additional AI-SLOP Prevention Rules
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-alert': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'no-nested-ternary': 'error',
      'no-unneeded-ternary': 'error',
      'no-throw-literal': 'error',
      'no-return-await': 'off', // Handled by TypeScript rule
      'no-useless-return': 'error',
      'no-useless-concat': 'error',
      'no-useless-escape': 'error',
      'no-useless-rename': 'error',
      'no-useless-constructor': 'error',
      'no-useless-catch': 'error',
      'no-useless-computed-key': 'error',
      'no-void': 'error',
      'no-with': 'error',
      'no-labels': 'error',
      'no-lone-blocks': 'error',
      'no-loop-func': 'error',
      'no-magic-numbers': ['error', {
        ignore: [0, 1, -1, 2, 10, 100, 1000],
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        detectObjects: false
      }],
      'no-multi-spaces': 'error',
      'no-multiple-empty-lines': ['error', { max: 3, maxEOF: 1 }],
      'no-new-object': 'error',
      'no-new-wrappers': 'error',
      'no-octal-escape': 'error',
      'no-param-reassign': 'error',
      'no-plusplus': 'error',
      'no-proto': 'error',
      'no-redeclare': 'error',
      'no-regex-spaces': 'error',
      'no-return-assign': 'error',
      'no-self-compare': 'error',
      'no-sequences': 'error',
      'no-shadow-restricted-names': 'error',
      'no-spaced-func': 'error',
      'no-trailing-spaces': 'error',
      'no-undef-init': 'error',
      'no-undefined': 'error',
      'no-unmodified-loop-condition': 'error',
      'no-unused-expressions': 'error',
      'no-use-before-define': 'error',
      'no-useless-call': 'error',
      'no-whitespace-before-property': 'error',
      'object-curly-spacing': ['error', 'always'],
      'object-property-newline': ['error', { allowMultiplePropertiesPerLine: true }],
      'one-var': ['error', 'never'],
      'one-var-declaration-per-line': 'error',
      'operator-assignment': 'error',
      'operator-linebreak': ['error', 'after'],
      'padded-blocks': ['error', 'never'],
      'quote-props': ['error', 'as-needed'],
      'quotes': ['error', 'single', { avoidEscape: true }],
      'semi': ['error', 'always'],
      'semi-spacing': 'error',
      'space-before-blocks': 'error',
      'space-before-function-paren': ['error', 'never'],
      'space-in-parens': 'error',
      'space-infix-ops': 'error',
      'space-unary-ops': 'error',
      'spaced-comment': ['error', 'always'],
      'template-curly-spacing': 'error',
      'wrap-iife': 'error',
      'yield-star-spacing': 'error',
    },
  },

  // TypeScript-specific configuration
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    plugins: {
      '@typescript-eslint': tsEslint,
    },
    rules: {
      // TypeScript-specific rules
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_'
      }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/prefer-as-const': 'error',
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/prefer-string-starts-ends-with': 'error',
      '@typescript-eslint/require-array-sort-compare': ['error', {
        ignoreStringArrays: true
      }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/consistent-type-imports': ['error', {
        prefer: 'type-imports',
        fixStyle: 'separate-type-imports'
      }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'typeLike',
          format: ['PascalCase']
        },
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: {
            regex: '^I[A-Z]',
            match: false
          }
        }
      ],
      '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/strict-boolean-expressions': 'off',

      // Override base rules with TypeScript equivalents
      'no-unused-vars': 'off',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      'no-return-await': 'off',
      '@typescript-eslint/return-await': ['error', 'in-try-catch'],
    },
  },

  // API routes - stricter rules for database operations
  {
    files: ['src/routes/api/**/*.ts'],
    rules: {
      // Enforce type safety for Prisma operations
      '@typescript-eslint/no-explicit-any': 'error',
      // Additional strictness for API routes
      '@typescript-eslint/explicit-function-return-type': ['error', {
        allowExpressions: true,
        allowTypedFunctionExpressions: true,
      }],
    },
  },

  // Test files - relaxed rules for testing patterns
  {
    files: ['tests/**/*.ts', 'tests/**/*.test.ts', '**/*.test.ts'],
    rules: {
      // Allow magic numbers in tests (HTTP status codes, test data, etc.)
      'no-magic-numbers': 'off',
      // Allow non-null assertions in tests where we control the data
      '@typescript-eslint/no-non-null-assertion': 'off',
      // Allow max lines per function in integration tests
      'max-lines-per-function': 'off',
      // Allow max lines per file in integration tests
      'max-lines': 'off',
      // Allow unary operators (++/--)in test loops
      'no-plusplus': 'off',
      // Allow console in test setup/helpers
      'no-console': 'off',
      // Allow throw in test helpers for error testing
      'no-restricted-syntax': 'off',
      // Allow use-before-define in test setup
      'no-use-before-define': 'off',
      // Allow any type in test mocks
      '@typescript-eslint/no-explicit-any': 'off',
      // Allow undefined in test assertions
      'no-undefined': 'off',
      // Allow duplicate strings in tests (test descriptions, assertions)
      'sonarjs/no-duplicate-string': 'off',
      // Less strict import ordering in tests
      'import/order': 'warn',
      // Allow object injection in test helpers (false positives)
      'security/detect-object-injection': 'off',
      // Allow optional chaining in tests (Prisma relations can be null)
      '@typescript-eslint/no-unnecessary-condition': 'off',
    },
  },

  // E2E test files - relaxed rules similar to unit tests
  {
    files: ['e2e/**/*.ts'],
    rules: {
      // Allow magic numbers in e2e tests (HTTP status codes, timeouts, test data, etc.)
      'no-magic-numbers': 'off',
      // Allow non-null assertions in tests where we control the data
      '@typescript-eslint/no-non-null-assertion': 'off',
      // Allow max lines per function in e2e tests
      'max-lines-per-function': 'off',
      // Allow max lines per file in e2e tests
      'max-lines': 'off',
      // Allow unary operators (++/--) in test loops
      'no-plusplus': 'off',
      // Allow console in test helpers
      'no-console': 'off',
      // Allow throw in test helpers for error scenarios
      'no-restricted-syntax': 'off',
      // Allow use-before-define in test setup
      'no-use-before-define': 'off',
      // Allow any type in test mocks
      '@typescript-eslint/no-explicit-any': 'off',
      // Allow undefined in test assertions
      'no-undefined': 'off',
      // Allow duplicate strings in tests (test descriptions, URLs, etc.)
      'sonarjs/no-duplicate-string': 'off',
      // Less strict import ordering in tests
      'import/order': 'warn',
      // Allow object injection in test helpers (false positives)
      'security/detect-object-injection': 'off',
      // Allow optional chaining in tests (Playwright can return null)
      '@typescript-eslint/no-unnecessary-condition': 'off',
      // Allow floating promises in Playwright tests (they handle it)
      '@typescript-eslint/no-floating-promises': 'off',
      // Allow max params in test helper functions
      'max-params': 'off',
      // Allow max statements in e2e tests
      'max-statements': 'off',
      // Allow higher complexity in e2e test scenarios
      'complexity': 'off',
      'sonarjs/cognitive-complexity': 'off',
    },
  },

  // Ignore patterns
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'build/**',
      '.solid/**',
      '.output/**',
      '.vinxi/**',
      'public/**',
      'scripts/**',
      'src/routes/api/test/**', // Test-only API endpoints - excluded from linting
      '.claude/**', // Exclude Claude Code infrastructure files
      'eslint.config.js',
      'eslint-plugin-tailwind-patterns.js',
      '.eslintrc-tailwind-patterns.js',
      'postcss.config.cjs',
      'tailwind.config.cjs',
      'app.config.ts', // Configuration file - exclude from linting
      'app.config.timestamp_*.js', // Generated config files - exclude from linting
      'vitest.config.ts', // Vitest configuration
      'vitest.integration.config.ts', // Vitest integration test configuration
      'src/shared/styles/tailwind-patterns.ts',
      'src/shared/validation/generated/**', // Ignore autogenerated Prisma Zod schemas
      '**/*.d.ts',
    ],
  },
];
