/**
 * Current User API Integration Tests
 *
 * Tests the /api/auth/current endpoint with real database interactions.
 * Validates session validation and user retrieval.
 */

import type { User } from '@prisma/client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword, createSession } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET } from '~/routes/api/auth/current';

// Test constants
const TEST_USER_EMAIL = 'current-user-test@example.com';
const TEST_USER_PASSWORD = 'testpassword123';
const TEST_USER_NAME = 'Current User Test';
const TEST_USER_HANDLE = 'currentusertest';
const HTTP_OK = 200;
const HTTP_UNAUTHORIZED = 401;

describe('GET /api/auth/current', () => {
  let testUserId: string;
  let testUser: User;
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
    testUser = user;

    // Create a valid session
    sessionId = await createSession(user.id);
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
  // Success Cases - With Middleware User
  // ============================================================================

  it('should return current user when user is in event.locals', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('authenticated', true);
    expect(data).toHaveProperty('user');
    expect(data.user).toMatchObject({
      id: testUserId,
      email: TEST_USER_EMAIL,
      name: TEST_USER_NAME,
      handle: TEST_USER_HANDLE,
      role: 'USER',
    });
  });

  it('should include user createdAt date', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof GET>[0];
    const response = await GET(event);

    const data = await response.json();
    expect(data.user).toHaveProperty('createdAt');
    expect(new Date(data.user.createdAt)).toBeInstanceOf(Date);
  });

  // ============================================================================
  // Success Cases - With Session Cookie (Fallback)
  // ============================================================================

  it('should return user with valid session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        Cookie: `session=${sessionId}`,
      },
    });

    // No user in locals - should fall back to session validation
    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('user');
    expect(data.user).toMatchObject({
      id: testUserId,
      email: TEST_USER_EMAIL,
      name: TEST_USER_NAME,
      handle: TEST_USER_HANDLE,
      role: 'USER',
    });
  });

  it('should return user with valid session header', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        'x-session-id': sessionId,
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('user');
    expect(data.user.id).toBe(testUserId);
  });

  // ============================================================================
  // Failure Cases
  // ============================================================================

  it('should return unauthorized without session', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('Unauthorized');
  });

  it('should return unauthorized with invalid session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        Cookie: 'session=invalid-session-id',
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data.error).toBe('Unauthorized');
  });

  it('should return unauthorized with expired session', async() => {
    // Create an expired session
    const expiredSession = await db.session.create({
      data: {
        userId: testUserId,
        expiresAt: new Date(Date.now() - 1000), // Expired 1 second ago
      },
    });

    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        Cookie: `session=${expiredSession.id}`,
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data.error).toBe('Unauthorized');
  });

  it('should return unauthorized with empty session cookie', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        Cookie: 'session=',
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_UNAUTHORIZED);
  });

  // ============================================================================
  // Edge Cases
  // ============================================================================

  it('should handle multiple cookies in header', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        Cookie: `other=value; session=${sessionId}; another=cookie`,
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data.user.id).toBe(testUserId);
  });

  it('should prefer session header over cookie', async() => {
    // Create a second session
    const secondSessionId = await createSession(testUserId);

    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
      headers: {
        'x-session-id': sessionId,
        Cookie: `session=${secondSessionId}`,
      },
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data.user.id).toBe(testUserId);
  });

  it('should return consistent user data structure', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof GET>[0];
    const response = await GET(event);

    const data = await response.json();

    // Verify exact structure
    const expectedKeys = ['authenticated', 'user'];
    expect(Object.keys(data).sort()).toEqual(expectedKeys.sort());

    const expectedUserKeys = ['id', 'email', 'name', 'handle', 'role', 'createdAt'];
    expect(Object.keys(data.user).sort()).toEqual(expectedUserKeys.sort());
  });

  it('should include error timestamp on unauthorized response', async() => {
    const request = new Request('http://localhost:3000/api/auth/current', {
      method: 'GET',
    });

    const event = { request, locals: {} } as Parameters<typeof GET>[0];
    const response = await GET(event);

    const data = await response.json();
    expect(data).toHaveProperty('timestamp');
    expect(data).toHaveProperty('status', 401);
  });
});
