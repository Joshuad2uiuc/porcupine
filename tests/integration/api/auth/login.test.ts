/**
 * Login API Integration Tests
 *
 * Tests the /api/auth/login endpoint with real database interactions.
 * Validates authentication logic, session creation, and cookie handling.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { POST } from '~/routes/api/auth/login';

// Test constants
const TEST_USER_EMAIL = 'login-test@example.com';
const TEST_USER_PASSWORD = 'securepass123';
const TEST_USER_NAME = 'Login Test User';
const TEST_USER_HANDLE = 'logintest';
const HTTP_OK = 200;
const HTTP_UNAUTHORIZED = 401;
const HTTP_BAD_REQUEST = 400;

describe('POST /api/auth/login', () => {
  let testUserId: string;
  let passwordHash: string;

  // Setup: Create a test user before each test
  beforeEach(async() => {
    passwordHash = await hashPassword(TEST_USER_PASSWORD);
    const user = await db.user.create({
      data: {
        email: TEST_USER_EMAIL,
        passwordHash,
        name: TEST_USER_NAME,
        handle: TEST_USER_HANDLE,
      },
    });
    testUserId = user.id;
  });

  // Cleanup: Delete test user and sessions after each test
  afterEach(async() => {
    if (testUserId) {
      // Delete sessions first due to foreign key constraint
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

  it('should successfully login with valid credentials', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });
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

  it('should create a session in the database on successful login', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    await POST({ request });

    // Verify session was created in database
    const sessions = await db.session.findMany({
      where: { userId: testUserId },
    });

    expect(sessions.length).toBe(1);
    expect(sessions[0]).toMatchObject({
      userId: testUserId,
    });
    expect(sessions[0]?.expiresAt).toBeInstanceOf(Date);
    expect(sessions[0]?.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('should set a session cookie on successful login', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });

    const setCookie = response.headers.get('Set-Cookie');
    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain('session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('Max-Age=');
  });

  it('should set session cookie with Secure flag for HTTPS', async() => {
    const request = new Request('https://example.com/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });

    const setCookie = response.headers.get('Set-Cookie');
    expect(setCookie).toContain('Secure');
  });

  it('should not set Secure flag for HTTP (localhost)', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });

    const setCookie = response.headers.get('Set-Cookie');
    expect(setCookie).not.toContain('Secure');
  });

  it('should handle case-insensitive email login', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL.toUpperCase(),
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });

    // Login should fail since we don't normalize email in the route
    // (email is case-sensitive in our db lookup)
    expect(response.status).toBe(HTTP_UNAUTHORIZED);
  });

  // ============================================================================
  // Failure Cases - Invalid Credentials
  // ============================================================================

  it('should reject login with incorrect password', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: 'wrongpassword',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('Invalid credentials');
  });

  it('should reject login with non-existent email', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data.error).toBe('Invalid credentials');
  });

  it('should not create session on failed login', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: 'wrongpassword',
      }),
    });

    await POST({ request });

    // Verify no new session was created
    const sessions = await db.session.findMany({
      where: { userId: testUserId },
    });

    expect(sessions.length).toBe(0);
  });

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should reject login with invalid email format', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject login with missing email', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_USER_PASSWORD,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject login with missing password', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject login with empty password', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: '',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject login with empty request body', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  // ============================================================================
  // Session Management
  // ============================================================================

  it('should allow multiple concurrent sessions for same user', async() => {
    // First login
    const request1 = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    await POST({ request: request1 });

    // Second login
    const request2 = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    await POST({ request: request2 });

    // Verify two sessions exist
    const sessions = await db.session.findMany({
      where: { userId: testUserId },
    });

    expect(sessions.length).toBe(2);
  });

  it('should set session expiry to 7 days in the future', async() => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
        password: TEST_USER_PASSWORD,
      }),
    });

    const beforeLogin = Date.now();
    await POST({ request });
    const afterLogin = Date.now();

    // Verify session expiry
    const session = await db.session.findFirst({
      where: { userId: testUserId },
    });

    expect(session).toBeTruthy();

    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const expectedMinExpiry = beforeLogin + SEVEN_DAYS_MS;
    const expectedMaxExpiry = afterLogin + SEVEN_DAYS_MS;

    expect(session?.expiresAt.getTime()).toBeGreaterThanOrEqual(expectedMinExpiry);
    expect(session?.expiresAt.getTime()).toBeLessThanOrEqual(expectedMaxExpiry);
  });
});
