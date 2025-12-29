/**
 * Change Password API Integration Tests
 *
 * Tests the /api/auth/change-password endpoint with real database interactions.
 * Validates password change logic, authentication, and security measures.
 */

import type { User } from '@prisma/client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword, verifyPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { POST } from '~/routes/api/auth/change-password';

// Test constants
const TEST_USER_EMAIL = 'change-password-test@example.com';
const TEST_USER_PASSWORD = 'oldpassword123';
const NEW_PASSWORD = 'newpassword456';
const TEST_USER_NAME = 'Change Password Test User';
const TEST_USER_HANDLE = 'changepasstest';
const HTTP_OK = 200;
const HTTP_UNAUTHORIZED = 401;
const HTTP_BAD_REQUEST = 400;

describe('POST /api/auth/change-password', () => {
  let testUserId: string;
  let testUser: User;

  // Setup: Create a test user before each test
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
  });

  // Cleanup: Delete test user after each test
  afterEach(async() => {
    if (testUserId) {
      await db.user.delete({
        where: { id: testUserId },
      });
    }
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should successfully change password with valid credentials', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toMatchObject({
      success: true,
      message: 'Password changed successfully',
    });
  });

  it('should update password hash in database', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    await POST(event);

    // Verify password was updated in database
    const updatedUser = await db.user.findUnique({
      where: { id: testUserId },
    });

    expect(updatedUser).toBeTruthy();

    // Old password should no longer work
    const oldPasswordValid = await verifyPassword(TEST_USER_PASSWORD, updatedUser!.passwordHash);
    expect(oldPasswordValid).toBe(false);

    // New password should work
    const newPasswordValid = await verifyPassword(NEW_PASSWORD, updatedUser!.passwordHash);
    expect(newPasswordValid).toBe(true);
  });

  it('should allow login with new password after change', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    await POST(event);

    // Verify new password works
    const updatedUser = await db.user.findUnique({
      where: { id: testUserId },
    });

    const canVerify = await verifyPassword(NEW_PASSWORD, updatedUser!.passwordHash);
    expect(canVerify).toBe(true);
  });

  // ============================================================================
  // Authentication Cases
  // ============================================================================

  it('should reject request without authentication', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: {} } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_UNAUTHORIZED);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('Unauthorized');
  });

  it('should reject with incorrect current password', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'wrongpassword',
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toContain('Current password is incorrect');
  });

  it('should not update password when current password is incorrect', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'wrongpassword',
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    await POST(event);

    // Verify password was NOT updated in database
    const unchangedUser = await db.user.findUnique({
      where: { id: testUserId },
    });

    // Original password should still work
    const originalPasswordValid = await verifyPassword(TEST_USER_PASSWORD, unchangedUser!.passwordHash);
    expect(originalPasswordValid).toBe(true);
  });

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should reject empty current password', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: '',
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject new password that is too short', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: 'short', // Less than 8 characters
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject missing current password', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newPassword: NEW_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject missing new password', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject empty request body', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  // ============================================================================
  // Edge Cases
  // ============================================================================

  it('should allow changing to a long password', async() => {
    const longPassword = 'a'.repeat(128); // Max password length

    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: longPassword,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_OK);

    // Verify long password works
    const updatedUser = await db.user.findUnique({
      where: { id: testUserId },
    });

    const canVerify = await verifyPassword(longPassword, updatedUser!.passwordHash);
    expect(canVerify).toBe(true);
  });

  it('should handle special characters in password', async() => {
    const specialPassword = 'P@ssw0rd!#$%^&*()_+-=[]{}|;:\'",.<>?/~`';

    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: specialPassword,
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    expect(response.status).toBe(HTTP_OK);

    // Verify special character password works
    const updatedUser = await db.user.findUnique({
      where: { id: testUserId },
    });

    const canVerify = await verifyPassword(specialPassword, updatedUser!.passwordHash);
    expect(canVerify).toBe(true);
  });

  it('should allow changing password to same as current (no restriction)', async() => {
    const request = new Request('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: TEST_USER_PASSWORD,
        newPassword: TEST_USER_PASSWORD, // Same password
      }),
    });

    const event = { request, locals: { user: testUser } } as Parameters<typeof POST>[0];
    const response = await POST(event);

    // This should succeed as we don't have a restriction against using the same password
    expect(response.status).toBe(HTTP_OK);
  });
});
