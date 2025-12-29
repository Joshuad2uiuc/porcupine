/**
 * Test Context Helpers for E2E Tests
 *
 * Provides centralized setup and cleanup for test isolation.
 * Ensures consistent patterns across all e2e tests with automatic cleanup.
 */

import type { Page } from '@playwright/test';

import { setupAuthenticatedUser, logoutViaAPI } from './auth';
import { createTestUser, type TestUser } from './fixtures';
import { clearUserTestDataViaAPI } from './seeding';

/**
 * Test context that handles setup and cleanup automatically
 */
export interface E2ETestContext {
  testUser: TestUser;
  testId: string;
  page: Page;
}

/**
 * Setup authenticated test context with automatic cleanup
 * Use in beforeEach for consistent test isolation
 *
 * @param page - Playwright page object
 * @param prefix - Prefix for test user (e.g., 'library', 'queue')
 * @param workerIndex - Playwright worker index for parallel isolation
 * @returns Test context with user and test ID
 */
export async function setupTestContext(
  page: Page,
  prefix: string = 'e2e',
  workerIndex: number = 0
): Promise<E2ETestContext> {
  // Create unique test user with worker-aware ID
  const testUser = createTestUser(prefix, workerIndex);

  // Setup authentication
  await setupAuthenticatedUser(page, testUser);

  // Defensive cleanup (in case of previous test failure)
  await clearUserTestDataViaAPI(page).catch(() => {
    // Ignore errors - user might be brand new
  });

  // Extract test ID from email for fingerprinting
  const emailParts = testUser.email.split('@');
  const testId = emailParts[0] ?? '';

  return {
    testUser,
    testId,
    page,
  };
}

/**
 * Cleanup test context
 * Use in afterEach for thorough cleanup
 *
 * @param page - Playwright page object
 */
export async function cleanupTestContext(page: Page): Promise<void> {
  // Check if user has an active session before attempting cleanup
  const response = await page.request.get('/api/auth/current').catch(() => null);

  if (response?.ok()) {
    const data = await response.json().catch(() => ({}));

    // Only attempt cleanup if there's an active user session
    if (data.user) {
      await clearUserTestDataViaAPI(page).catch((error) => {
        // Silently ignore 401 errors (session expired/cleared)
        if (!error.message?.includes('401') && !error.message?.includes('Unauthorized')) {
          console.warn('Cleanup warning:', error.message ?? error);
        }
      });
    }
  }

  // Logout (ignore errors if already logged out)
  await logoutViaAPI(page).catch(() => {
    // Already logged out or session expired
  });
}
