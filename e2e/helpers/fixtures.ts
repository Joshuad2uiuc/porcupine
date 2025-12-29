/**
 * Test user fixtures for E2E tests
 *
 * Uses unique identifiers based on worker index, timestamps, and random strings
 * to avoid conflicts between parallel test runs.
 */

// Generate unique identifier for test runs
const generateUniqueId = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}_${random}`;
};


/**
 * Generate test-specific unique ID using worker index + timestamp + random
 * Format: w{workerIndex}_{timestamp}_{random}
 * Example: w0_1732742891234_abc123
 *
 * This ensures isolation between parallel test workers
 */
export const generateTestId = (workerIndex: number = 0): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `w${workerIndex}_${timestamp}_${random}`;
};

// Base test user factory
export interface TestUser {
  email: string;
  handle: string;
  password: string;
  name: string;
}

/**
 * Create a unique test user with generated identifiers
 * Each call generates a new user with unique email and handle
 * Handle format: {prefix}_{shortId} (max 30 chars)
 *
 * @param prefix - Prefix for test user (e.g., 'library', 'queue', 'auth')
 * @param workerIndex - Playwright worker index for parallel test isolation (default: 0)
 */
export const createTestUser = (prefix = 'e2e', workerIndex: number = 0): TestUser => {
  const testId = generateTestId(workerIndex);
  // For backwards compatibility, also support old format when workerIndex is 0
  const uniqueId = workerIndex === 0 ? generateUniqueId() : testId;

  return {
    email: `${prefix}_${testId}@example.com`,
    // Handle must be max 30 chars, truncate testId if needed
    handle: `${prefix}_${testId.substring(0, 20)}`.substring(0, 30),
    password: 'TestPassword123!',
    name: `Test User ${uniqueId}`,
  };
};

/**
 * Pre-defined test users for specific scenarios
 * Note: These should only be used when user uniqueness is not critical
 * For most tests, use createTestUser() instead
 */
export const staticTestUsers = {
  primary: {
    email: 'e2e_primary@example.com',
    handle: 'e2e_primary_user',
    password: 'TestPassword123!',
    name: 'Primary Test User',
  },
  secondary: {
    email: 'e2e_secondary@example.com',
    handle: 'e2e_secondary_user',
    password: 'TestPassword123!',
    name: 'Secondary Test User',
  },
  invalid: {
    email: 'invalid@example.com',
    password: 'WrongPassword123!',
  },
};

/**
 * Valid password that meets minimum requirements (8 characters)
 */
export const validPassword = 'TestPassword123!';

/**
 * Invalid passwords for negative testing
 */
export const invalidPasswords = {
  tooShort: 'Test12!', // 7 characters, minimum is 8
  empty: '',
};

/**
 * Invalid emails for negative testing
 */
export const invalidEmails = {
  noAt: 'invalidemail.com',
  empty: '',
  withSpaces: 'test @example.com',
};
