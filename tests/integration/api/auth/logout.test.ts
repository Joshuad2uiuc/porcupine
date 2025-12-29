/**
 * Logout API Integration Tests
 *
 * Tests the /api/auth/logout endpoint with real database interactions.
 * Validates session destruction and cookie clearing.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword, createSession } from '~/lib/auth';
import { db } from '~/lib/db';
import { POST } from '~/routes/api/auth/logout';

// Test constants
const TEST_USER_EMAIL = 'logout-test@example.com';
const TEST_USER_PASSWORD = 'securepass123';
const TEST_USER_NAME = 'Logout Test User';
const TEST_USER_HANDLE = 'logouttest';
const HTTP_OK = 200;

describe('POST /api/auth/logout', () => {
  let testUserId: string;
  let sessionId: string;

  // Setup: Create a test user and session before each test
  beforeEach(async() => {
    const passwordHash = await hashPassword(TEST_USER_PASSWORD);
    const user = await db.user.create({
      data: {
        email: TEST_USER_EMAIL,
        passwordHash,
        name: TEST_USER_NAME,
        handle: TEST_USER_HANDLE,
      },
    });
    testUserId = user.id;

    // Create a session for the user
    sessionId = await createSession(testUserId);
  });

  // Cleanup: Delete test user and sessions after each test
  afterEach(async() => {
    if (testUserId) {
      await db.session.deleteMany({
        where: { userId: testUserId },
      });
      await db.user.delete({
        where: { id: testUserId },
      });
    }
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should successfully logout with valid session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toEqual({ success: true });
  });

  it('should delete session from database on logout', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    await POST({ request });

    // Verify session was deleted from database
    const session = await db.session.findUnique({
      where: { id: sessionId },
    });

    expect(session).toBeNull();
  });

  it('should clear session cookie on logout', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    const response = await POST({ request });

    const setCookieHeaders = response.headers.getSetCookie();
    expect(setCookieHeaders.length).toBeGreaterThan(0);

    // Check if session cookie is cleared
    const sessionCookie = setCookieHeaders.find(cookie => cookie.startsWith('session='));
    expect(sessionCookie).toBeTruthy();
    expect(sessionCookie).toContain('Max-Age=0');
  });

  it('should clear multiple auth-related cookies', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    const response = await POST({ request });

    const setCookieHeaders = response.headers.getSetCookie();

    // Should clear session cookie
    const sessionCookie = setCookieHeaders.find(cookie => cookie.startsWith('session='));
    expect(sessionCookie).toBeTruthy();
    expect(sessionCookie).toContain('Max-Age=0');

    // Should also clear other potential auth cookies
    const authTokenCookie = setCookieHeaders.find(cookie => cookie.startsWith('auth-token='));
    const sessionIdCookie = setCookieHeaders.find(cookie => cookie.startsWith('sessionId='));
    const userSessionCookie = setCookieHeaders.find(cookie => cookie.startsWith('user-session='));

    expect(authTokenCookie).toBeTruthy();
    expect(sessionIdCookie).toBeTruthy();
    expect(userSessionCookie).toBeTruthy();
  });

  it('should successfully logout even without session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toEqual({ success: true });
  });

  it('should successfully logout with invalid session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: 'session=invalid-session-id',
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toEqual({ success: true });
  });

  it('should successfully logout with expired session', async() => {
    // Create an expired session
    const expiredSession = await db.session.create({
      data: {
        userId: testUserId,
        expiresAt: new Date(Date.now() - 1000), // Expired 1 second ago
      },
    });

    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${expiredSession.id}`,
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    // Verify expired session was deleted
    const session = await db.session.findUnique({
      where: { id: expiredSession.id },
    });
    expect(session).toBeNull();
  });

  it('should handle session ID from x-session-id header', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': sessionId,
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    // Verify session was deleted
    const session = await db.session.findUnique({
      where: { id: sessionId },
    });
    expect(session).toBeNull();
  });

  // ============================================================================
  // Multiple Session Handling
  // ============================================================================

  it('should only delete the specific session, not all user sessions', async() => {
    // Create a second session for the same user
    const secondSessionId = await createSession(testUserId);

    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    await POST({ request });

    // Verify first session was deleted
    const firstSession = await db.session.findUnique({
      where: { id: sessionId },
    });
    expect(firstSession).toBeNull();

    // Verify second session still exists
    const secondSession = await db.session.findUnique({
      where: { id: secondSessionId },
    });
    expect(secondSession).toBeTruthy();
  });

  // ============================================================================
  // Cookie Handling Edge Cases
  // ============================================================================

  it('should handle multiple cookies in Cookie header', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `other=value; session=${sessionId}; another=value`,
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    // Verify session was deleted
    const session = await db.session.findUnique({
      where: { id: sessionId },
    });
    expect(session).toBeNull();
  });

  it('should handle Cookie header with extra whitespace', async() => {
    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `  session=${sessionId}  ; other=value  `,
      },
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    // Verify session was deleted
    const session = await db.session.findUnique({
      where: { id: sessionId },
    });
    expect(session).toBeNull();
  });

  it('should prefer x-session-id header over cookie', async() => {
    // Create a second session
    const secondSessionId = await createSession(testUserId);

    const request = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${secondSessionId}`,
        'x-session-id': sessionId, // Header takes precedence
      },
    });

    await POST({ request });

    // Verify header session was deleted
    const headerSession = await db.session.findUnique({
      where: { id: sessionId },
    });
    expect(headerSession).toBeNull();

    // Verify cookie session still exists
    const cookieSession = await db.session.findUnique({
      where: { id: secondSessionId },
    });
    expect(cookieSession).toBeTruthy();
  });

  // ============================================================================
  // Idempotency
  // ============================================================================

  it('should be idempotent - calling logout twice should succeed', async() => {
    const request1 = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    const response1 = await POST({ request: request1 });
    expect(response1.status).toBe(HTTP_OK);

    // Second logout with same session
    const request2 = new Request('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session=${sessionId}`,
      },
    });

    const response2 = await POST({ request: request2 });
    expect(response2.status).toBe(HTTP_OK);

    const data = await response2.json();
    expect(data).toEqual({ success: true });
  });
});
