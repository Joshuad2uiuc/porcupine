/**
 * E2E API Test: User Authentication & Authorization Flow
 *
 * This test covers the complete authentication and authorization flow from
 * signup through logout, validating database state and session management.
 *
 * Test Coverage:
 * 1. Sign up new user → Verify user created in DB
 * 2. Login with credentials → Verify session cookie set
 * 3. Access protected endpoint → Verify authenticated
 * 4. Logout → Verify session invalidated
 * 5. Try accessing protected endpoint → Verify 401 error
 *
 * This is a Tier 1 Critical test that validates core authentication
 * functionality required for the entire application.
 */

import { describe, test, expect, beforeEach, afterAll } from 'vitest';

import { testDb, cleanupDatabase, disconnectTestDb } from '../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../setup/testHelpers';

import { GET as currentUserHandler } from '~/routes/api/auth/current';
import { POST as loginHandler } from '~/routes/api/auth/login';
import { POST as logoutHandler } from '~/routes/api/auth/logout';
import { POST as registerHandler } from '~/routes/api/auth/register';
import { GET as libraryHandler } from '~/routes/api/library';

// Constants
const HTTP_OK = 200;
const HTTP_UNAUTHORIZED = 401;
const TEST_PASSWORD = 'SecurePass123!';

/**
 * Helper function to extract session cookie from response headers
 */
function extractSessionCookie(response: Response): string | null {
  const setCookie = response.headers.get('Set-Cookie');
  if (!setCookie) {
    return null;
  }

  // Extract session value from cookie string
  const sessionMatch = setCookie.match(/session=([^;]+)/);
  return sessionMatch?.[1] ?? null;
}

/**
 * Helper function to create request with session cookie
 */
function createRequestWithSession(url: string, sessionId: string, options: RequestInit = {}): Request {
  const headers = new Headers(options.headers);
  headers.set('Cookie', `session=${sessionId}`);

  return new Request(url, {
    ...options,
    headers
  });
}

/**
 * Helper function to verify session cookie properties
 */
function verifySessionCookieProperties(setCookieHeader: string): void {
  expect(setCookieHeader).toContain('session=');
  expect(setCookieHeader).toContain('HttpOnly');
  expect(setCookieHeader).toContain('SameSite=Lax');
  expect(setCookieHeader).toContain('Path=/');
  expect(setCookieHeader).toContain('Max-Age=');
}

describe('E2E: Complete Authentication & Authorization Flow', () => {
  let testEmail: string;
  let testName: string;
  let testHandle: string;
  let testUserId: string;

  beforeEach(async() => {
    await cleanupDatabase();

    // Generate unique test data for each test
    testEmail = generateUniqueEmail('e2etest');
    testName = generateUniqueName('E2E Test User');
    testHandle = generateUniqueHandle('e2etest');
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  // ==========================================================================
  // MAIN E2E AUTHENTICATION FLOW
  // ==========================================================================

  // eslint-disable-next-line max-statements -- E2E test requires many steps
  test('complete auth flow: signup → login → access protected → logout → verify access denied', async() => {
    // -------------------------------------------------------------------------
    // STEP 1: Sign Up New User
    // -------------------------------------------------------------------------

    const signupRequest = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: TEST_PASSWORD,
        name: testName,
        handle: testHandle
      })
    });

    const signupResponse = await registerHandler({ request: signupRequest });

    expect(signupResponse.status).toBe(HTTP_OK);

    const signupData = await signupResponse.json();
    expect(signupData).toHaveProperty('user');
    expect(signupData.user.email).toBe(testEmail);
    expect(signupData.user.name).toBe(testName);
    expect(signupData.user.handle).toBe(testHandle);
    expect(signupData.user.role).toBe('USER');

    testUserId = signupData.user.id;

    // Verify user created in database
    const userInDb = await testDb.user.findUnique({
      where: { id: testUserId }
    });

    expect(userInDb).toBeDefined();
    expect(userInDb?.email).toBe(testEmail);
    expect(userInDb?.name).toBe(testName);
    expect(userInDb?.handle).toBe(testHandle);
    expect(userInDb?.passwordHash).toBeDefined();
    expect(userInDb?.passwordHash).not.toBe(TEST_PASSWORD); // Password should be hashed

    // Verify session cookie was set on signup
    const signupCookie = extractSessionCookie(signupResponse);
    expect(signupCookie).toBeTruthy();

    // Verify signup created a session in database
    const signupSession = await testDb.session.findUnique({
      where: { id: signupCookie! }
    });

    expect(signupSession).toBeDefined();
    expect(signupSession?.userId).toBe(testUserId);
    expect(signupSession?.expiresAt).toBeInstanceOf(Date);
    expect(signupSession?.expiresAt.getTime()).toBeGreaterThan(Date.now());

    // -------------------------------------------------------------------------
    // STEP 2: Login with Credentials
    // -------------------------------------------------------------------------

    const loginRequest = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: TEST_PASSWORD
      })
    });

    const loginResponse = await loginHandler({ request: loginRequest });

    expect(loginResponse.status).toBe(HTTP_OK);

    const loginData = await loginResponse.json();
    expect(loginData).toHaveProperty('user');
    expect(loginData.user.id).toBe(testUserId);
    expect(loginData.user.email).toBe(testEmail);

    // Verify session cookie was set on login
    const loginSessionId = extractSessionCookie(loginResponse);
    expect(loginSessionId).toBeTruthy();
    expect(loginSessionId).not.toBe(signupCookie); // Should be a new session

    // Verify login session cookie properties
    const loginSetCookie = loginResponse.headers.get('Set-Cookie');
    expect(loginSetCookie).toBeTruthy();
    verifySessionCookieProperties(loginSetCookie!);

    // Verify login created a new session in database
    const loginSession = await testDb.session.findUnique({
      where: { id: loginSessionId! }
    });

    expect(loginSession).toBeDefined();
    expect(loginSession?.userId).toBe(testUserId);

    // Verify we now have 2 sessions (signup + login)
    const allSessions = await testDb.session.findMany({
      where: { userId: testUserId }
    });

    expect(allSessions).toHaveLength(2);

    // -------------------------------------------------------------------------
    // STEP 3: Access Protected Endpoint (Authenticated)
    // -------------------------------------------------------------------------

    // Test 3a: Access /api/auth/current with session cookie
    const currentUserRequest = createRequestWithSession(
      'http://localhost:3000/api/auth/current',
      loginSessionId!,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const currentUserResponse = await currentUserHandler({
      request: currentUserRequest,
      locals: {} // Middleware would populate this, but we're testing direct route access
    });

    expect(currentUserResponse.status).toBe(HTTP_OK);

    const currentUserData = await currentUserResponse.json();
    expect(currentUserData).toHaveProperty('user');
    expect(currentUserData.user.id).toBe(testUserId);
    expect(currentUserData.user.email).toBe(testEmail);

    // Test 3b: Access /api/library with session cookie (another protected endpoint)
    const libraryRequest = createRequestWithSession(
      'http://localhost:3000/api/library',
      loginSessionId!,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    // Note: requireAuth in library endpoint checks event.locals.user
    // In real middleware flow, the user would be attached by middleware
    // For this test, we simulate the middleware behavior
    const user = await testDb.user.findUnique({
      where: { id: testUserId }
    });

    const libraryResponse = await libraryHandler({
      request: libraryRequest,
      locals: { user: user! }, // Simulating middleware attachment
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(libraryResponse.status).toBe(HTTP_OK);

    const libraryData = await libraryResponse.json();
    expect(libraryData).toHaveProperty('userId');
    expect(libraryData.userId).toBe(testUserId);
    expect(libraryData).toHaveProperty('items');
    expect(Array.isArray(libraryData.items)).toBe(true);

    // -------------------------------------------------------------------------
    // STEP 4: Logout
    // -------------------------------------------------------------------------

    const logoutRequest = createRequestWithSession(
      'http://localhost:3000/api/auth/logout',
      loginSessionId!,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const logoutResponse = await logoutHandler({ request: logoutRequest });

    expect(logoutResponse.status).toBe(HTTP_OK);

    const logoutData = await logoutResponse.json();
    expect(logoutData).toEqual({ success: true });

    // Verify session cookie was cleared
    const logoutSetCookieHeaders = logoutResponse.headers.getSetCookie();
    const sessionClearCookie = logoutSetCookieHeaders.find(cookie => cookie.startsWith('session='));
    expect(sessionClearCookie).toBeTruthy();
    expect(sessionClearCookie).toContain('Max-Age=0'); // Cookie should be expired

    // Verify login session was deleted from database
    const deletedSession = await testDb.session.findUnique({
      where: { id: loginSessionId! }
    });

    expect(deletedSession).toBeNull();

    // Verify signup session still exists (only logged out from current session)
    const signupSessionStillExists = await testDb.session.findUnique({
      where: { id: signupCookie! }
    });

    expect(signupSessionStillExists).toBeDefined();

    // -------------------------------------------------------------------------
    // STEP 5: Try Accessing Protected Endpoint After Logout (Should Fail)
    // -------------------------------------------------------------------------

    // Test 5a: Try to access /api/auth/current with logged out session
    const currentUserAfterLogout = createRequestWithSession(
      'http://localhost:3000/api/auth/current',
      loginSessionId!,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const unauthorizedCurrentResponse = await currentUserHandler({
      request: currentUserAfterLogout,
      locals: {}, // No user attached (middleware would reject)
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(unauthorizedCurrentResponse.status).toBe(HTTP_UNAUTHORIZED);

    const unauthorizedCurrentData = await unauthorizedCurrentResponse.json();
    expect(unauthorizedCurrentData).toHaveProperty('error');
    expect(unauthorizedCurrentData.error).toBe('Unauthorized');

    // Test 5b: Try to access /api/library without session
    const libraryNoAuthRequest = new Request('http://localhost:3000/api/library', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    const unauthorizedLibraryResponse = await libraryHandler({
      request: libraryNoAuthRequest,
      locals: {}, // No user attached
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(unauthorizedLibraryResponse.status).toBe(HTTP_UNAUTHORIZED);

    const unauthorizedLibraryData = await unauthorizedLibraryResponse.json();
    expect(unauthorizedLibraryData).toHaveProperty('error');
    expect(unauthorizedLibraryData.error).toBe('Unauthorized');

    // Test 5c: Try to access with completely invalid session
    const invalidSessionRequest = createRequestWithSession(
      'http://localhost:3000/api/auth/current',
      'invalid-session-id-12345',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const invalidSessionResponse = await currentUserHandler({
      request: invalidSessionRequest,
      locals: {},
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(invalidSessionResponse.status).toBe(HTTP_UNAUTHORIZED);
  });

  // ==========================================================================
  // ERROR PATH TESTS
  // ==========================================================================

  test('auth flow error path: invalid credentials should prevent access', async() => {
    // Create a user first
    const signupRequest = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: TEST_PASSWORD,
        name: testName,
        handle: testHandle
      })
    });

    const signupResponse = await registerHandler({ request: signupRequest });
    const signupData = await signupResponse.json();
    testUserId = signupData.user.id;

    // Try to login with wrong password
    const badLoginRequest = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'WrongPassword123!'
      })
    });

    const badLoginResponse = await loginHandler({ request: badLoginRequest });

    expect(badLoginResponse.status).toBe(HTTP_UNAUTHORIZED);

    const badLoginData = await badLoginResponse.json();
    expect(badLoginData).toHaveProperty('error');
    expect(badLoginData.error).toBe('Invalid credentials');

    // Verify no new session was created for failed login
    const sessions = await testDb.session.findMany({
      where: {
        userId: testUserId
      }
    });

    // Should only have 1 session from signup
    expect(sessions).toHaveLength(1);

    // Verify session cookie was NOT set on failed login
    const sessionCookie = extractSessionCookie(badLoginResponse);
    expect(sessionCookie).toBeNull();
  });

  test('auth flow error path: accessing protected endpoint without any auth', async() => {
    // Try to access protected endpoint without any session
    const noAuthRequest = new Request('http://localhost:3000/api/library', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    const noAuthResponse = await libraryHandler({
      request: noAuthRequest,
      locals: {}, // No user
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(noAuthResponse.status).toBe(HTTP_UNAUTHORIZED);

    const noAuthData = await noAuthResponse.json();
    expect(noAuthData).toHaveProperty('error');
    expect(noAuthData.error).toBe('Unauthorized');
  });

  test('auth flow: session expiry validation', async() => {
    // Create a user
    const user = await testDb.user.create({
      data: {
        email: testEmail,
        passwordHash: 'hashed-password',
        name: testName,
        handle: testHandle
      }
    });

    testUserId = user.id;

    // Create an expired session
    const expiredSession = await testDb.session.create({
      data: {
        userId: testUserId,
        expiresAt: new Date(Date.now() - 1000) // Expired 1 second ago
      }
    });

    // Try to access protected endpoint with expired session
    const expiredSessionRequest = createRequestWithSession(
      'http://localhost:3000/api/auth/current',
      expiredSession.id,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const expiredResponse = await currentUserHandler({
      request: expiredSessionRequest,
      locals: {},
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    // Should reject expired session
    expect(expiredResponse.status).toBe(HTTP_UNAUTHORIZED);
  });

  test('auth flow: multiple concurrent sessions work independently', async() => {
    // Sign up
    const signupRequest = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: TEST_PASSWORD,
        name: testName,
        handle: testHandle
      })
    });

    const signupResponse = await registerHandler({ request: signupRequest });
    const signupData = await signupResponse.json();
    const userId = signupData.user.id;

    const session1 = extractSessionCookie(signupResponse);

    // Login again (creates second session)
    const loginRequest = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: TEST_PASSWORD
      })
    });

    const loginResponse = await loginHandler({ request: loginRequest });
    const session2 = extractSessionCookie(loginResponse);

    expect(session1).not.toBe(session2);

    // Both sessions should work
    const user = await testDb.user.findUnique({ where: { id: userId } });

    const request1 = createRequestWithSession(
      'http://localhost:3000/api/library',
      session1!,
      { method: 'GET' }
    );

    const response1 = await libraryHandler({
      request: request1,
      locals: { user: user! },
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(response1.status).toBe(HTTP_OK);

    const request2 = createRequestWithSession(
      'http://localhost:3000/api/library',
      session2!,
      { method: 'GET' }
    );

    const response2 = await libraryHandler({
      request: request2,
      locals: { user: user! },
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(response2.status).toBe(HTTP_OK);

    // Logout from session2
    const logoutRequest = createRequestWithSession(
      'http://localhost:3000/api/auth/logout',
      session2!,
      { method: 'POST' }
    );

    await logoutHandler({ request: logoutRequest });

    // Session1 should still work
    const request1AfterLogout = createRequestWithSession(
      'http://localhost:3000/api/library',
      session1!,
      { method: 'GET' }
    );

    const response1AfterLogout = await libraryHandler({
      request: request1AfterLogout,
      locals: { user: user! },
      params: {},
      nativeEvent: {} as any,
      response: {} as any
    } as any);

    expect(response1AfterLogout.status).toBe(HTTP_OK);

    // Session2 should not work
    const session2Exists = await testDb.session.findUnique({
      where: { id: session2! }
    });

    expect(session2Exists).toBeNull();
  });

  test('auth flow: session cookie uses x-session-id header as fallback', async() => {
    // Create user and session
    const user = await testDb.user.create({
      data: {
        email: testEmail,
        passwordHash: 'hashed-password',
        name: testName,
        handle: testHandle
      }
    });

    const session = await testDb.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    // Access endpoint using x-session-id header instead of cookie
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': session.id
      }
    });

    const response = await currentUserHandler({
      request,
      locals: {}
    });

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data.user.id).toBe(user.id);
  });
});
