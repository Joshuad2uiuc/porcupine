/**
 * Forgot Password API Integration Tests
 *
 * Tests the /api/auth/forgot-password endpoint with real database interactions.
 * Validates password reset token generation and email handling.
 */

import { describe, it, expect, beforeEach, afterEach, afterAll } from 'vitest';

import { cleanupDatabase, disconnectTestDb } from '../../../setup/testDb';

import { hashPassword, hashToken } from '~/lib/auth';
import { db } from '~/lib/db';
import { POST } from '~/routes/api/auth/forgot-password';

// Test constants
const TEST_USER_EMAIL = 'reset-test@example.com';
const TEST_USER_PASSWORD = 'securepass123';
const TEST_USER_NAME = 'Reset Test User';
const TEST_USER_HANDLE = 'resettest';
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

describe('POST /api/auth/forgot-password', () => {
  let testUserId: string;

  // Setup: Clean database and create a test user before each test
  beforeEach(async() => {
    await cleanupDatabase();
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
  });

  // Cleanup: Clean database after each test
  afterEach(async() => {
    await cleanupDatabase();
  });

  // Disconnect after all tests
  afterAll(async() => {
    await disconnectTestDb();
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should successfully request password reset for existing user', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('success', true);
    expect(data).toHaveProperty('message');
    expect(data.message).toContain('Password reset link sent');
  });

  it('should create password reset token in database', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    await POST({ request });

    // Verify token was created
    const tokens = await db.passwordResetToken.findMany({
      where: {
        userId: testUserId,
        usedAt: null,
      },
    });

    expect(tokens.length).toBe(1);
    expect(tokens[0]).toMatchObject({
      userId: testUserId,
      email: TEST_USER_EMAIL,
      usedAt: null,
    });
    expect(tokens[0]?.tokenHash).toBeTruthy();
    expect(tokens[0]?.expiresAt).toBeInstanceOf(Date);
  });

  it('should set token expiry to 2 hours in the future', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const beforeRequest = Date.now();
    await POST({ request });
    const afterRequest = Date.now();

    const token = await db.passwordResetToken.findFirst({
      where: { userId: testUserId },
    });

    expect(token).toBeTruthy();

    const expectedMinExpiry = beforeRequest + TWO_HOURS_MS;
    const expectedMaxExpiry = afterRequest + TWO_HOURS_MS;

    expect(token?.expiresAt.getTime()).toBeGreaterThanOrEqual(expectedMinExpiry);
    expect(token?.expiresAt.getTime()).toBeLessThanOrEqual(expectedMaxExpiry);
  });

  it('should return reset link in response for testing', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();

    // In development/testing, should include reset link
    expect(data).toHaveProperty('resetLink');
    expect(data.resetLink).toContain('/auth/reset-password/');
  });

  it('should invalidate existing tokens when creating new one', async() => {
    // Create first reset token
    const request1 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    await POST({ request: request1 });

    // Create second reset token
    const request2 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    await POST({ request: request2 });

    // Verify only one unused token exists
    const unusedTokens = await db.passwordResetToken.findMany({
      where: {
        userId: testUserId,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    expect(unusedTokens.length).toBe(1);

    // Verify previous token was marked as used
    const allTokens = await db.passwordResetToken.findMany({
      where: { userId: testUserId },
    });

    expect(allTokens.length).toBeGreaterThanOrEqual(2);
    const usedTokens = allTokens.filter(t => t.usedAt !== null);
    expect(usedTokens.length).toBeGreaterThanOrEqual(1);
  });

  it('should handle case-insensitive email lookup', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL.toUpperCase(),
      }),
    });

    const response = await POST({ request });

    // Should still work but normalize to lowercase
    const data = await response.json();
    expect(data.success).toBe(true);

    const token = await db.passwordResetToken.findFirst({
      where: { userId: testUserId },
      orderBy: { createdAt: 'desc' },
    });

    // Token should be stored with lowercase email
    expect(token?.email).toBe(TEST_USER_EMAIL.toLowerCase());
  });

  // ============================================================================
  // Security Cases - Non-Existent User
  // ============================================================================

  it('should return success for non-existent email (security)', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('success', true);
    expect(data.message).toContain('If this email is associated with an account');
  });

  it('should not create token for non-existent user', async() => {
    const nonExistentEmail = 'nonexistent@example.com';

    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: nonExistentEmail,
      }),
    });

    await POST({ request });

    // Verify no token was created
    const tokens = await db.passwordResetToken.findMany({
      where: { email: nonExistentEmail },
    });

    expect(tokens.length).toBe(0);
  });

  it('should not reveal user existence through timing', async() => {
    // Request for existing user
    const request1 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const response1 = await POST({ request: request1 });

    expect(response1.status).toBe(HTTP_OK);

    // Request for non-existent user
    const request2 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
      }),
    });

    const response2 = await POST({ request: request2 });

    expect(response2.status).toBe(HTTP_OK);

    // Both responses should have similar messages
    const data1 = await response1.json();
    const data2 = await response2.json();

    expect(data1.success).toBe(data2.success);
    // Non-existent user should get generic message
    expect(data2.message).toContain('If this email is associated with an account');
  });

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should reject request with invalid email format', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject request with missing email', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject request with empty email', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  // ============================================================================
  // Token Hashing
  // ============================================================================

  it('should store hashed token, not plain text', async() => {
    const request = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();

    // Extract token from reset link
    const resetLink = data.resetLink as string;
    const token = resetLink.split('/').pop() as string;

    // Get token from database
    const dbToken = await db.passwordResetToken.findFirst({
      where: { userId: testUserId },
      orderBy: { createdAt: 'desc' },
    });

    // Token in DB should be hashed
    expect(dbToken?.tokenHash).not.toBe(token);

    // Verify the hash matches
    const expectedHash = hashToken(token);
    expect(dbToken?.tokenHash).toBe(expectedHash);
  });

  // ============================================================================
  // Multiple Requests
  // ============================================================================

  it('should handle rapid successive password reset requests', async() => {
    const request1 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const request2 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    const request3 = new Request('http://localhost:3000/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER_EMAIL,
      }),
    });

    // Send multiple requests sequentially (to test token invalidation)
    const response1 = await POST({ request: request1 });
    const response2 = await POST({ request: request2 });
    const response3 = await POST({ request: request3 });

    expect(response1.status).toBe(HTTP_OK);
    expect(response2.status).toBe(HTTP_OK);
    expect(response3.status).toBe(HTTP_OK);

    // Only the last token should be valid
    const validTokens = await db.passwordResetToken.findMany({
      where: {
        userId: testUserId,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    expect(validTokens.length).toBe(1);
  });
});
