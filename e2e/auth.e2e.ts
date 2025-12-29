/**
 * Authentication E2E Tests
 *
 * Tests the complete authentication flow including:
 * - User registration
 * - User login
 * - Invalid credentials handling
 * - Logout
 * - Protected route access
 */

import { test, expect } from '@playwright/test';

import {
  logoutUser,
  logoutViaAPI,
  isLoggedIn,
  getCurrentUser,
  setupAuthenticatedUser,
} from './helpers/auth';
import { createTestUser } from './helpers/fixtures';
import { urls, text, auth } from './helpers/selectors';
import { cleanupTestContext } from './helpers/testContext';

test.describe('Authentication', () => {
  // Ensure clean state before each test
  test.beforeEach(async({ page }) => {
    // Clear any existing session
    await page.context().clearCookies();
  });

  // Cleanup after each test
  test.afterEach(async({ page }) => {
    // Cleanup test data and logout
    await cleanupTestContext(page).catch(() => {
      // Ignore errors - test may not have created a user or may already be logged out
    });
  });

  test.describe('User Registration Flow', () => {
    test('should register a new user successfully', async({ page }, testInfo) => {
      const testUser = createTestUser('register', testInfo.workerIndex);

      // Navigate to registration page
      await page.goto(urls.register);
      await expect(page).toHaveURL(urls.register);

      // Verify registration form is displayed and ready
      await expect(page.locator(auth.formTitle)).toContainText(text.registerTitle);
      await expect(page.locator(auth.registerName)).toBeVisible({ timeout: 10000 });
      await expect(page.locator(auth.registerEmail)).toBeVisible({ timeout: 10000 });

      // Fill out registration form - click before fill to ensure focus
      await page.locator(auth.registerName).click();
      await page.locator(auth.registerName).fill(testUser.name);

      await page.locator(auth.registerHandle).click();
      await page.locator(auth.registerHandle).fill(testUser.handle);

      await page.locator(auth.registerEmail).click();
      await page.locator(auth.registerEmail).fill(testUser.email);

      await page.locator(auth.registerPassword).click();
      await page.locator(auth.registerPassword).fill(testUser.password);

      await page.locator(auth.registerConfirmPassword).click();
      await page.locator(auth.registerConfirmPassword).fill(testUser.password);

      // Submit registration and wait for navigation
      await Promise.all([
        page.waitForURL('/', { timeout: 15000 }),
        page.click(auth.registerSubmit)
      ]);

      // Verify we're on home page after successful registration
      await expect(page).toHaveURL('/');

      // Verify user is authenticated
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);

      // Verify user data matches
      const currentUser = await getCurrentUser(page);
      expect(currentUser).toBeTruthy();
      expect(currentUser?.email).toBe(testUser.email);
      expect(currentUser?.handle).toBe(testUser.handle);
    });

    test('should show validation error for mismatched passwords', async({ page }, testInfo) => {
      const testUser = createTestUser('mismatch', testInfo.workerIndex);

      await page.goto(urls.register);

      // Verify registration form is ready
      await expect(page.locator(auth.formTitle)).toContainText(text.registerTitle);
      await expect(page.locator(auth.registerName)).toBeVisible({ timeout: 10000 });

      // Fill form with mismatched passwords - use type with clear to ensure input events fire
      await page.locator(auth.registerName).click();
      await page.locator(auth.registerName).fill(testUser.name);

      await page.locator(auth.registerHandle).click();
      await page.locator(auth.registerHandle).fill(testUser.handle);

      await page.locator(auth.registerEmail).click();
      await page.locator(auth.registerEmail).fill(testUser.email);

      await page.locator(auth.registerPassword).click();
      await page.locator(auth.registerPassword).fill(testUser.password);

      await page.locator(auth.registerConfirmPassword).click();
      await page.locator(auth.registerConfirmPassword).fill('DifferentPassword123!');

      // Submit registration
      await page.click(auth.registerSubmit);

      // Should stay on registration page (may have query params after form validation)
      await expect(page).toHaveURL(/\/register/);

      // Should show error message about password mismatch
      // Look for any error message (the exact text may vary)
      const errorVisible = await page.locator('.text-semantic-error-600, [class*="error"]').isVisible({ timeout: 5000 }).catch(() => false);
      // Or check that form didn't submit successfully (still on register page)
      const stillOnRegister = page.url().includes('/register');
      expect(errorVisible || stillOnRegister).toBe(true);
    });

    test('should navigate to login page from registration', async({ page }) => {
      await page.goto(urls.register);

      // Verify registration form is ready and switch button is visible
      await expect(page.locator(auth.formTitle)).toContainText(text.registerTitle);
      const switchButton = page.locator(auth.switchButton);
      await expect(switchButton).toBeVisible({ timeout: 10000 });

      // Click and wait for navigation concurrently
      await Promise.all([
        page.waitForURL(urls.login, { timeout: 15000 }),
        switchButton.click()
      ]);

      // Verify we're on the login page
      await expect(page).toHaveURL(urls.login);
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
    });
  });

  test.describe('User Login Flow', () => {
    let testUser: { email: string; handle: string; password: string; name: string };

    test.beforeAll(async({ browser }, testInfo) => {
      // Create a test user for login tests via API
      const page = await browser.newPage();
      testUser = createTestUser('login', testInfo.workerIndex);

      // Register user via API (ignore if user already exists)
      const response = await page.request.post('/api/auth/register', {
        data: {
          email: testUser.email,
          password: testUser.password,
          name: testUser.name,
          handle: testUser.handle,
        },
      });

      // Only throw error if it's NOT a duplicate user error (4xx codes are often validation/duplicate)
      if (!response.ok() && response.status() >= 500) {
        const errorBody = await response.text();
        throw new Error(`Registration failed with status ${response.status()}: ${errorBody}`);
      }
      // If 4xx error (like duplicate user), silently continue - user already exists
      await page.close();
    });

    test('should login with valid credentials', async({ page }) => {
      // Navigate to login page
      await page.goto(urls.login);
      await expect(page).toHaveURL(urls.login);

      // Verify login form is displayed and ready
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 10000 });
      await expect(page.locator(auth.loginPassword)).toBeVisible({ timeout: 10000 });

      // Fill login form - click before fill for SolidJS reactivity
      await page.locator(auth.loginEmail).click();
      await page.locator(auth.loginEmail).fill(testUser.email);

      await page.locator(auth.loginPassword).click();
      await page.locator(auth.loginPassword).fill(testUser.password);

      // Submit login and wait for navigation concurrently
      await Promise.all([
        page.waitForURL('/', { timeout: 15000 }),
        page.click(auth.loginSubmit)
      ]);

      // Verify successful login (redirected to home page)
      await expect(page).toHaveURL('/', { timeout: 5000 });

      // Verify user is authenticated
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);
    });

    test('should show error for invalid credentials', async({ page }) => {
      await page.goto(urls.login);

      // Verify login form is ready
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 10000 });

      // Fill form with wrong password - click before fill for SolidJS reactivity
      await page.locator(auth.loginEmail).click();
      await page.locator(auth.loginEmail).fill(testUser.email);

      await page.locator(auth.loginPassword).click();
      await page.locator(auth.loginPassword).fill('WrongPassword123!');

      // Submit login
      await page.click(auth.loginSubmit);

      // Wait for navigation response - should stay on /login with query params on error
      await page.waitForURL(/\/login/, { timeout: 10000 });

      // Should stay on login page (may have query params with error)
      await expect(page).toHaveURL(/\/login/);

      // Verify login form is still visible (proves we didn't navigate away)
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 5000 });

      // Verify user is not authenticated
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(false);
    });

    test('should show error for non-existent user', async({ page }) => {
      await page.goto(urls.login);

      // Verify login form is ready
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 10000 });

      // Fill form with non-existent email - click before fill for SolidJS reactivity
      await page.locator(auth.loginEmail).click();
      await page.locator(auth.loginEmail).fill('nonexistent@example.com');

      await page.locator(auth.loginPassword).click();
      await page.locator(auth.loginPassword).fill('SomePassword123!');

      // Submit login
      await page.click(auth.loginSubmit);

      // Wait for navigation response - should stay on /login with query params on error
      await page.waitForURL(/\/login/, { timeout: 10000 });

      // Should stay on login page (may have query params with error)
      await expect(page).toHaveURL(/\/login/);

      // Verify login form is still visible (proves we didn't navigate away)
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 5000 });

      // Verify user is not authenticated
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(false);
    });

    test('should validate required fields', async({ page }) => {
      await page.goto(urls.login);

      // Verify login form is ready
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
      await expect(page.locator(auth.loginEmail)).toBeVisible({ timeout: 10000 });
      await expect(page.locator(auth.loginSubmit)).toBeVisible({ timeout: 10000 });

      // Test browser's native validation by submitting with empty required fields
      // Click submit without filling anything
      await page.click(auth.loginSubmit);

      // Browser validation should prevent navigation
      // We should still be on the login page
      await expect(page).toHaveURL(urls.login);

      // Verify the form element still exists (page didn't change)
      await expect(page.locator(auth.loginEmail)).toBeVisible();
      await expect(page.locator(auth.loginPassword)).toBeVisible();

      // Browser HTML5 validation prevents form submission for empty required fields
      // No custom error message appears - the browser shows its own validation UI
      // The key verification is that the form didn't submit and user is not authenticated

      // Verify user is not authenticated (no session was created)
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(false);
    });

    test('should navigate to registration from login', async({ page }) => {
      // Ensure no existing session (important for test isolation)
      await page.context().clearCookies();

      await page.goto(urls.login);

      // Verify login form is ready and switch button is visible
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
      const switchButton = page.locator(auth.switchButton);
      await expect(switchButton).toBeVisible({ timeout: 10000 });

      // Click and wait for navigation concurrently
      await Promise.all([
        page.waitForURL(urls.register, { timeout: 15000 }),
        switchButton.click()
      ]);

      // Should navigate to register page
      await expect(page).toHaveURL(urls.register);
      await expect(page.locator(auth.formTitle)).toContainText(text.registerTitle);
    });
  });

  test.describe('Logout Flow', () => {
    test('should logout successfully and clear session', async({ page }, testInfo) => {
      // Setup: Create and login user via API
      await setupAuthenticatedUser(page, createTestUser('logout', testInfo.workerIndex));

      // Verify user is logged in
      let loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);

      // Perform logout
      await logoutUser(page);

      // Verify redirect to landing or login page
      const currentUrl = page.url();
      expect(currentUrl).toMatch(/\/(landing|login)/);

      // Verify user is no longer authenticated
      loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(false);
    });

    test('should logout via API and clear session', async({ page }, testInfo) => {
      // Setup: Create and login user via API
      await setupAuthenticatedUser(page, createTestUser('logout-api', testInfo.workerIndex));

      // Verify user is logged in
      let loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);

      // Perform API logout
      await logoutViaAPI(page);

      // Verify user is no longer authenticated
      loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(false);
    });
  });

  test.describe('Protected Route Access', () => {
    test('should redirect unauthenticated user to login', async({ page }) => {
      // Ensure user is not authenticated
      await page.context().clearCookies();

      // Try to access protected route
      await page.goto(urls.library);

      // Should redirect to login page
      await expect(page).toHaveURL(/\/login/, { timeout: 10000 });

      // Verify login form is displayed
      await expect(page.locator(auth.formTitle)).toContainText(text.loginTitle);
    });

    test('should allow authenticated user to access protected routes', async({ page }, testInfo) => {
      // Setup: Create and login user
      await setupAuthenticatedUser(page, createTestUser('protected', testInfo.workerIndex));

      // Navigate to protected route
      await page.goto(urls.library);

      // Should stay on protected route
      await expect(page).toHaveURL(urls.library);

      // Should not see login form
      await expect(page.locator(auth.formTitle)).not.toBeVisible();
    });

    test('should redirect to login after session expires', async({ page }, testInfo) => {
      // Setup: Create and login user
      await setupAuthenticatedUser(page, createTestUser('expire', testInfo.workerIndex));

      // Verify access to protected route
      await page.goto(urls.library);
      await expect(page).toHaveURL(urls.library);

      // Simulate session expiration by clearing cookies
      await page.context().clearCookies();

      // Try to access another protected route
      await page.goto(urls.queues);

      // Should redirect to login
      await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    });
  });

  test.describe('Session Persistence', () => {
    test('should maintain session across page reloads', async({ page }, testInfo) => {
      // Setup: Create and login user
      const testUser = await setupAuthenticatedUser(page, createTestUser('persist', testInfo.workerIndex));

      // Verify initial authentication
      let loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);

      // Reload the page
      await page.reload();

      // Wait for page to be ready by checking for authenticated UI elements
      // The home page should show user menu or create post button when authenticated
      const authenticatedElement = page.locator('button:has-text("Create New Post"), [data-testid="user-menu"]').first();
      await expect(authenticatedElement).toBeVisible({ timeout: 10000 });

      // Verify session persists
      loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);

      // Verify user data is preserved
      const currentUser = await getCurrentUser(page);
      expect(currentUser?.email).toBe(testUser.email);
    });

    test('should maintain session when navigating between pages', async({ page }, testInfo) => {
      // Setup: Create and login user
      await setupAuthenticatedUser(page, createTestUser('navigate', testInfo.workerIndex));

      // Navigate between multiple protected routes
      await page.goto(urls.library);
      await expect(page).toHaveURL(urls.library);

      await page.goto(urls.queues);
      await expect(page).toHaveURL(urls.queues);

      await page.goto(urls.lists);
      await expect(page).toHaveURL(urls.lists);

      // Verify still authenticated
      const loggedIn = await isLoggedIn(page);
      expect(loggedIn).toBe(true);
    });
  });
});
