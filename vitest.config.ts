import path from 'path';

import solid from 'vite-plugin-solid';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [solid()],
  test: {
    // Test environment
    environment: 'jsdom',

    // Global setup
    globals: true,

    // Run tests sequentially to avoid database conflicts
    // E2E API tests share the same test database
    pool: 'forks',

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'dist/',
        '.solid/',
        'tests/',
        '**/*.config.*',
        '**/*.d.ts',
      ],
    },

    // Test patterns
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'tests/**/*.{test,spec}.{ts,tsx}',
    ],

    // Exclude patterns
    exclude: [
      'node_modules',
      'dist',
      '.solid',
      'tests/e2e/**', // Exclude Playwright e2e tests
      'tests/e2e-api/**', // Exclude E2E API tests (run via test:integration)
      'tests/integration/**', // Exclude integration tests (run via test:integration)
    ],

    // Timeout for tests
    // Integration tests need more time due to database operations
    testTimeout: 5000, // 5 seconds max for integration tests
  },

  resolve: {
    alias: {
      '~': path.resolve(__dirname, './src'),
    },
    conditions: ['development', 'browser'],
  },
});
