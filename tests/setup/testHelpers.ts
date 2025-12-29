/**
 * Test Helper Utilities
 *
 * Provides utility functions for generating unique test data to avoid
 * conflicts when tests run in parallel or sequentially with shared database.
 */

let testCounter = 0;

/**
 * Generate a unique email address for testing
 * Uses timestamp and counter to ensure uniqueness across test runs
 */
export function generateUniqueEmail(prefix = 'test'): string {
  testCounter++;
  const timestamp = Date.now();
  return `${prefix}-${timestamp}-${testCounter}@example.com`;
}

/**
 * Generate a unique handle for testing
 * Uses timestamp and counter to ensure uniqueness across test runs
 */
export function generateUniqueHandle(prefix = 'testuser'): string {
  testCounter++;
  const timestamp = Date.now();
  return `${prefix}${timestamp}${testCounter}`;
}

/**
 * Generate a unique name for testing
 * Uses timestamp and counter to ensure uniqueness across test runs
 */
export function generateUniqueName(prefix = 'Test User'): string {
  testCounter++;
  return `${prefix} ${testCounter}`;
}

/**
 * Generate a unique list name for testing
 */
export function generateUniqueListName(prefix = 'Test List'): string {
  testCounter++;
  return `${prefix} ${testCounter}`;
}

/**
 * Generate a unique URL for testing
 */
export function generateUniqueUrl(domain = 'example.com'): string {
  testCounter++;
  const timestamp = Date.now();
  return `https://${domain}/article-${timestamp}-${testCounter}`;
}

/**
 * Generate a unique domain name for testing
 */
export function generateUniqueDomain(prefix = 'test'): string {
  testCounter++;
  const timestamp = Date.now();
  return `${prefix}${timestamp}${testCounter}.com`;
}

/**
 * Reset the test counter (useful for test isolation)
 */
export function resetTestCounter(): void {
  testCounter = 0;
}
