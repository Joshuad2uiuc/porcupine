/**
 * Reset Password API Integration Tests
 *
 * Tests the /api/auth/reset-password/[token] endpoint with real database interactions.
 * Validates token validation, password updates, and session creation.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword, createPasswordResetToken, verifyPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET, POST } from '~/routes/api/auth/reset-password/[token]';

// Test constants
const TEST_USER_EMAIL = 'password-reset@example.com';
const TEST_USER_PASSWORD = 'oldpassword123';
const TEST_NEW_PASSWORD = 'newpassword456';
const TEST_USER_NAME = 'Password Reset User';
const TEST_USER_HANDLE = 'passwordreset';
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const SHORT_PASSWORD_LENGTH = 7;

interface ResetPasswordTokenParams {
  token: string;
}

describe('GET /api/auth/reset-password/[token]', () => {
  let testUserId: string;
  let validToken: string;

  // Setup: Create a test user and reset token before each test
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

    // Create password reset token
    const tokenResult = await createPasswordResetToken(TEST_USER_EMAIL);
    if (tokenResult.success) {
      validToken = tokenResult.data.token;
    }
  });

  // Cleanup: Delete test user, sessions, and tokens after each test
  afterEach(async() => {
    if (testUserId) {
      await db.passwordResetToken.deleteMany({
        where: { userId: testUserId },
      });
      await db.session.deleteMany({
        where: { userId: testUserId },
      });
      await db.user.delete({
        where: { id: testUserId },
      });
    }
  });

  // ============================================================================
  // Token Validation (GET)
  // ============================================================================

  it('should validate a valid reset token', async() => {
    const response = await GET({
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('success', true);
    expect(data).toHaveProperty('user');
    expect(data.user).toMatchObject({
      email: TEST_USER_EMAIL,
      name: TEST_USER_NAME,
      handle: TEST_USER_HANDLE,
    });
    expect(data.user).not.toHaveProperty('id'); // Should not expose user ID
  });

  it('should reject invalid reset token', async() => {
    const response = await GET({
      params: { token: 'invalid-token-123' } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toContain('Invalid or expired');
  });

  it('should reject expired reset token', async() => {
    // Create an expired token
    const expiredDate = new Date(Date.now() - 1000); // Expired 1 second ago
    await db.passwordResetToken.create({
      data: {
        userId: testUserId,
        email: TEST_USER_EMAIL,
        tokenHash: 'expired-token-hash',
        expiresAt: expiredDate,
      },
    });

    const response = await GET({
      params: { token: 'expired-token' } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data.error).toContain('Invalid or expired');
  });

  it('should reject used reset token', async() => {
    // Mark token as used
    await db.passwordResetToken.updateMany({
      where: { userId: testUserId },
      data: { usedAt: new Date() },
    });

    const response = await GET({
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data.error).toContain('Invalid or expired');
  });

  it('should reject empty token', async() => {
    const response = await GET({
      params: { token: '' } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });
});

describe('POST /api/auth/reset-password/[token]', () => {
  let testUserId: string;
  let validToken: string;

  // Setup: Create a test user and reset token before each test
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

    // Create password reset token
    const tokenResult = await createPasswordResetToken(TEST_USER_EMAIL);
    if (tokenResult.success) {
      validToken = tokenResult.data.token;
    }
  });

  // Cleanup: Delete test user, sessions, and tokens after each test
  afterEach(async() => {
    if (testUserId) {
      await db.passwordResetToken.deleteMany({
        where: { userId: testUserId },
      });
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

  it('should successfully reset password with valid token', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('success', true);
    expect(data).toHaveProperty('message', 'Password reset successfully');
    expect(data).toHaveProperty('sessionToken');
  });

  it('should update password in database', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    // Verify password was updated
    const user = await db.user.findUnique({
      where: { id: testUserId },
    });

    expect(user).toBeTruthy();

    // Old password should not work
    const oldPasswordValid = await verifyPassword(TEST_USER_PASSWORD, user!.passwordHash);
    expect(oldPasswordValid).toBe(false);

    // New password should work
    const newPasswordValid = await verifyPassword(TEST_NEW_PASSWORD, user!.passwordHash);
    expect(newPasswordValid).toBe(true);
  });

  it('should mark token as used after password reset', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    // Verify token is marked as used
    const token = await db.passwordResetToken.findFirst({
      where: { userId: testUserId },
      orderBy: { createdAt: 'desc' },
    });

    expect(token?.usedAt).toBeInstanceOf(Date);
    expect(token?.usedAt).not.toBeNull();
  });

  it('should create a session after password reset', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    const data = await response.json();

    // Verify session was created
    const sessions = await db.session.findMany({
      where: { userId: testUserId },
    });

    expect(sessions.length).toBe(1);
    expect(sessions[0]?.id).toBe(data.sessionToken);
  });

  it('should set session cookie after password reset', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    const setCookie = response.headers.get('Set-Cookie');
    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain('session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
  });

  it('should hash new password before storing', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    const user = await db.user.findUnique({
      where: { id: testUserId },
    });

    // Password should be hashed (bcrypt format)
    expect(user?.passwordHash).not.toBe(TEST_NEW_PASSWORD);
    expect(user?.passwordHash).toMatch(/^\$2[aby]\$/); // Matches bcrypt $2a$, $2b$, or $2y$
  });

  // ============================================================================
  // Token Reuse Prevention
  // ============================================================================

  it('should not allow token reuse', async() => {
    // First password reset
    const request1 = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response1 = await POST({
      request: request1,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response1.status).toBe(HTTP_OK);

    // Try to use same token again
    const request2 = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: 'anotherpassword789',
      }),
    });

    const response2 = await POST({
      request: request2,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response2.status).toBe(HTTP_BAD_REQUEST);

    const data = await response2.json();
    expect(data.error).toContain('Invalid or expired');
  });

  it('should not allow expired token', async() => {
    // Create an expired token manually
    await db.passwordResetToken.updateMany({
      where: { userId: testUserId },
      data: { expiresAt: new Date(Date.now() - 1000) }, // Expired
    });

    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    // Password should not have been changed
    const user = await db.user.findUnique({
      where: { id: testUserId },
    });

    const oldPasswordStillValid = await verifyPassword(TEST_USER_PASSWORD, user!.passwordHash);
    expect(oldPasswordStillValid).toBe(true);
  });

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should reject password shorter than 8 characters', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: 'a'.repeat(SHORT_PASSWORD_LENGTH),
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    // Password should not have been changed
    const user = await db.user.findUnique({
      where: { id: testUserId },
    });

    const oldPasswordStillValid = await verifyPassword(TEST_USER_PASSWORD, user!.passwordHash);
    expect(oldPasswordStillValid).toBe(true);
  });

  it('should reject empty password', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: '',
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject missing password', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject invalid token format', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: 'invalid-token' } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject empty token', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: '' } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  // ============================================================================
  // Security Cases
  // ============================================================================

  it('should not reveal user information for invalid token', async() => {
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: 'invalid-token-abc123' } as ResetPasswordTokenParams,
    });

    const data = await response.json();
    expect(data).not.toHaveProperty('user');
    expect(data).not.toHaveProperty('email');
    expect(data).toHaveProperty('error');
  });

  it('should allow password reset even if old password was compromised', async() => {
    // This tests that password reset works independent of current password
    const request = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_NEW_PASSWORD,
      }),
    });

    const response = await POST({
      request,
      params: { token: validToken } as ResetPasswordTokenParams,
    });

    expect(response.status).toBe(HTTP_OK);

    // New password should work
    const user = await db.user.findUnique({
      where: { id: testUserId },
    });

    const newPasswordValid = await verifyPassword(TEST_NEW_PASSWORD, user!.passwordHash);
    expect(newPasswordValid).toBe(true);
  });

  // ============================================================================
  // Edge Cases
  // ============================================================================

  it('should handle concurrent password reset attempts with same token', async() => {
    const request1 = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: 'password1',
      }),
    });

    const request2 = new Request('http://localhost:3000/api/auth/reset-password/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: 'password2',
      }),
    });

    // Try concurrent requests with same token
    const [response1, response2] = await Promise.all([
      POST({
        request: request1,
        params: { token: validToken } as ResetPasswordTokenParams,
      }),
      POST({
        request: request2,
        params: { token: validToken } as ResetPasswordTokenParams,
      }),
    ]);

    // One should succeed, one should fail (or both could fail depending on timing)
    const statuses = [response1.status, response2.status];
    const hasSuccess = statuses.includes(HTTP_OK);

    // At least one should succeed
    expect(hasSuccess).toBe(true);
  });
});
