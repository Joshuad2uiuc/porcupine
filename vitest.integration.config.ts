import path from 'path';

import solid from 'vite-plugin-solid';
import { defineConfig } from 'vitest/config';

/**
 * Vitest Configuration for Integration Tests
 *
 * This configuration is specifically for backend integration tests that:
 * - Use a real test database (DATABASE_URL_TEST)
 * - Test API routes and database operations
 * - Run with proper test isolation
 * - Have longer timeouts for database operations
 *
 * Run integration tests with:
 * npm run test:integration
 *
 * Requirements:
 * - DATABASE_URL_TEST environment variable must be set
 * - Test database must be created and accessible
 * - PostgreSQL must be running
 */
export default defineConfig({
  plugins: [solid()],
  test: {
    // Test environment - use node for backend tests
    environment: 'node',

    // Global setup - runs migrations and prepares test database
    globalSetup: ['./tests/setup/globalSetup.ts'],

    // Global test utilities
    globals: true,

    // Test patterns - only include integration tests
    // Note: e2e-api tests should be run separately via test:e2e-api
    include: [
      'tests/integration/**/*.{test,spec}.{ts,tsx}',
    ],

    // Exclude patterns
    exclude: [
      'node_modules',
      'dist',
      '.solid',
      'tests/e2e/**',
      'tests/smoke/**',
      'tests/unit/**',
    ],

    // Timeout for integration tests
    // Integration tests need more time for database operations
    testTimeout: 5000, // 5 seconds for database operations

    // Setup files run before each test file
    setupFiles: ['./tests/setup/testSetup.ts', './tests/setup/mocks.ts'],

    // Pool options - run tests serially for database consistency
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true // Run all tests in a single process for database consistency
      }
    },

    // Disable isolation for faster test execution with shared database
    // Each test is responsible for its own cleanup via cleanupDatabase()
    isolate: false,

    // Run tests sequentially to avoid database conflicts
    sequence: {
      concurrent: false,
    },
    maxConcurrency: 1,
    fileParallelism: false,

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
  },

  resolve: {
    alias: {
      '~': path.resolve(__dirname, './src'),
    },
    conditions: ['development', 'node'],
  },
});
