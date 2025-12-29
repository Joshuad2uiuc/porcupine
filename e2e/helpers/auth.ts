import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { createTestUser, type TestUser } from './fixtures';
import { fillInput } from './form';

export type { TestUser } from './fixtures';

/**
 * Authentication helper functions for E2E tests
 */

/**
 * Register a new user through the UI
 */
export async function registerUser(page: Page, userData?: Partial<TestUser>): Promise<TestUser> {
  const user = { ...createTestUser('e2e'), ...userData };

  await page.goto('/register');

  // Wait for registration form to be ready
  await expect(page.locator('input[name="name"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('input[name="email"]')).toBeVisible({ timeout: 10000 });

  // Fill in the registration form fields in order they appear
  // Use click-before-fill pattern for SolidJS HydrationSafeInput
  await fillInput(page.locator('input[name="name"]'), user.name);
  await fillInput(page.locator('input[name="handle"]'), user.handle);
  await fillInput(page.locator('input[name="email"]'), user.email);
  await fillInput(page.locator('input[name="password"]'), user.password);
  await fillInput(page.locator('input[name="confirmPassword"]'), user.password);

  // Submit the form
  await page.locator('button[type="submit"]').click();

  // Wait for redirect (successful registration redirects to home)
  await page.waitForURL('/', { timeout: 10000 });

  // Wait for authenticated UI to confirm successful registration
  await expect(page.locator('button:has-text("Create New Post"), button:has-text("Post")')).toBeVisible({ timeout: 10000 });

  return user;
}

/**
 * Login a user through the UI
 */
export async function loginUser(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');

  // Wait for login form to be ready
  await expect(page.locator('input[name="email"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('input[name="password"]')).toBeVisible({ timeout: 10000 });

  // Fill in login form using name attributes
  // Use click-before-fill pattern for SolidJS HydrationSafeInput
  await fillInput(page.locator('input[name="email"]'), email);
  await fillInput(page.locator('input[name="password"]'), password);

  // Submit the form
  await page.locator('button[type="submit"]').click();

  // Wait for redirect to home page (login redirects to /)
  await page.waitForURL('/', { timeout: 10000 });

  // Wait for authenticated UI to confirm successful login
  await expect(page.locator('button:has-text("Create New Post"), button:has-text("Post")')).toBeVisible({ timeout: 10000 });
}

/**
 * Login via API for faster test setup (bypasses UI)
 */
export async function loginViaAPI(page: Page, email: string, password: string): Promise<void> {
  const response = await page.request.post('/api/auth/login', {
    data: { email, password },
  });

  if (!response.ok()) {
    throw new Error(`Failed to login via API: ${response.status()}`);
  }

  // Navigate to app to set cookies in browser context
  await page.goto('/');

  // Wait for authenticated home page to be ready
  await expect(page.locator('button:has-text("Create New Post"), button:has-text("Post")')).toBeVisible({ timeout: 10000 });
}

/**
 * Register and login a user via API for fast test setup
 * If the user already exists, attempts to login instead
 */
export async function setupAuthenticatedUser(page: Page, userData?: Partial<TestUser>): Promise<TestUser> {
  const user = { ...createTestUser('e2e'), ...userData };

  // Register via API
  const registerResponse = await page.request.post('/api/auth/register', {
    data: {
      email: user.email,
      handle: user.handle,
      password: user.password,
      name: user.name,
    },
  });

  if (!registerResponse.ok()) {
    const errorText = await registerResponse.text();

    // Check if user already exists - if so, just login instead of failing
    if (errorText.includes('already exists') || errorText.includes('already registered') || errorText.includes('User already')) {
      // User exists from previous test run, just login
      await loginViaAPI(page, user.email, user.password);
      return user;
    }

    throw new Error(`Failed to register user via API: ${registerResponse.status()} - ${errorText}`);
  }

  // Login via API
  await loginViaAPI(page, user.email, user.password);

  return user;
}

/**
 * Logout the current user via UI
 * Note: The logout button text is "Log out" (with space) in SettingsNavLinks
 */
export async function logoutUser(page: Page): Promise<void> {
  // Find and click logout button/link
  // The actual text in SettingsNavLinks is "Log out" (with space)
  const logoutButton = page.locator('button:has-text("Log out"), button:has-text("Logout"), button:has-text("Sign Out")');

  if (await logoutButton.isVisible({ timeout: 2000 })) {
    await logoutButton.click();
    // App redirects to /landing on logout (see SettingsNavLinks)
    await page.waitForURL(/\/(landing|login)/, { timeout: 10000 });
  } else {
    // Try API logout as fallback
    await page.request.post('/api/auth/logout');
    await page.goto('/login');
  }
}

/**
 * Logout via API for faster test teardown
 */
export async function logoutViaAPI(page: Page): Promise<void> {
  await page.request.post('/api/auth/logout');
  // Clear page context by navigating to login
  await page.goto('/login');

  // Wait for login page to be ready
  await expect(page.locator('input[name="email"]')).toBeVisible({ timeout: 10000 });
}

/**
 * Check if user is currently logged in
 */
export async function isLoggedIn(page: Page): Promise<boolean> {
  // Make a request to check auth status
  const response = await page.request.get('/api/auth/current');

  if (response.ok()) {
    const data = await response.json();
    return Boolean(data.user);
  }

  return false;
}

/**
 * Ensure user is authenticated, register if needed
 */
export async function ensureAuthenticated(page: Page, userData?: Partial<TestUser>): Promise<TestUser> {
  if (await isLoggedIn(page)) {
    // Return a placeholder - actual user data would need to be tracked
    return createTestUser('existing');
  }

  return setupAuthenticatedUser(page, userData);
}

/**
 * Clean up test user from database (via API if available)
 */
export async function cleanupTestUser(_page: Page, _userId: string): Promise<void> {
  // This would typically be done via a test-only API endpoint
  // or direct database access in test setup/teardown
  // Note: Unused parameters prefixed with underscore
}

/**
 * Get current authenticated user info
 */
export async function getCurrentUser(
  page: Page
): Promise<{ id: string; email: string; handle: string; name: string } | null> {
  const response = await page.request.get('/api/auth/current');

  if (response.ok()) {
    const data = await response.json();
    return data.user ?? null;
  }

  return null;
}
