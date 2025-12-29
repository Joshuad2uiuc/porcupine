/**
 * Test Setup - Mocks
 *
 * This file mocks SolidJS router functionality for integration tests.
 * Integration tests run in Node environment and don't have browser APIs like window.
 */

import { vi } from 'vitest';

// Ensure DATABASE_URL uses test database
if (process.env.DATABASE_URL_TEST) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
}

// Set email preview mode for tests to avoid rate limiting and actual email sending
process.env.EMAIL_DEV_PREVIEW = 'true';

// Mock @solidjs/router to prevent window access errors
vi.mock('@solidjs/router', () => ({
  json: (data: unknown, init?: ResponseInit) => {
    return new Response(JSON.stringify(data), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  },
}));
