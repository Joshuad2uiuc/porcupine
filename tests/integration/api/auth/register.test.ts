/**
 * Register API Integration Tests
 *
 * Tests the /api/auth/register endpoint with real database interactions.
 * Validates user creation, session creation, validation, and duplicate prevention.
 */

import { describe, it, expect, afterEach } from 'vitest';

import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../../setup/testHelpers';

import { verifyPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { POST } from '~/routes/api/auth/register';

// Test constants
const TEST_PASSWORD = 'securepass123';
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const SHORT_PASSWORD_LENGTH = 7;
const SHORT_HANDLE_LENGTH = 2;
const LONG_NAME_LENGTH = 101;
const LONG_HANDLE_LENGTH = 31;

describe('POST /api/auth/register', () => {
  let createdUserIds: string[] = [];

  // Generate unique test data for each test
  const getTestData = () => ({
    email: generateUniqueEmail('newuser'),
    name: generateUniqueName('New User'),
    handle: generateUniqueHandle('newuser'),
  });

  // Cleanup: Delete created users and their sessions after each test
  afterEach(async() => {
    if (createdUserIds.length > 0) {
      // Delete sessions first due to foreign key constraint
      await db.session.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
      await db.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
      createdUserIds = [];
    }
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should successfully register a new user with valid data', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('user');
    expect(data.user).toMatchObject({
      email: testData.email,
      name: testData.name,
      handle: testData.handle,
      role: 'USER',
    });
    expect(data.user.id).toBeTruthy();

    // Track for cleanup
    createdUserIds.push(data.user.id);
  });

  it('should create user in database with hashed password', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();
    createdUserIds.push(data.user.id);

    // Verify user exists in database
    const user = await db.user.findUnique({
      where: { id: data.user.id },
    });

    expect(user).toBeTruthy();
    expect(user?.email).toBe(testData.email);
    expect(user?.name).toBe(testData.name);
    expect(user?.handle).toBe(testData.handle);
    expect(user?.role).toBe('USER');

    // Verify password is hashed (not plain text)
    expect(user?.passwordHash).not.toBe(TEST_PASSWORD);
    // bcrypt prefix can be $2a$ or $2b$ depending on version
    expect(user?.passwordHash).toMatch(/^\$2[ab]\$/); // bcrypt prefix

    // Verify password hash is valid
    const isValid = await verifyPassword(TEST_PASSWORD, user!.passwordHash);
    expect(isValid).toBe(true);
  });

  it('should create a session on successful registration', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();
    createdUserIds.push(data.user.id);

    // Verify session was created
    const sessions = await db.session.findMany({
      where: { userId: data.user.id },
    });

    expect(sessions.length).toBe(1);
    expect(sessions[0]).toMatchObject({
      userId: data.user.id,
    });
    expect(sessions[0]?.expiresAt).toBeInstanceOf(Date);
  });

  it('should set session cookie on successful registration', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();
    createdUserIds.push(data.user.id);

    const setCookie = response.headers.get('Set-Cookie');
    expect(setCookie).toBeTruthy();
    expect(setCookie).toContain('session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Path=/');
  });

  it('should register with handle containing underscores and hyphens', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: 'test_user-123',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data.user.handle).toBe('test_user-123');
    createdUserIds.push(data.user.id);
  });

  it('should set default role as USER', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    const data = await response.json();
    createdUserIds.push(data.user.id);

    expect(data.user.role).toBe('USER');

    // Verify in database
    const user = await db.user.findUnique({
      where: { id: data.user.id },
    });
    expect(user?.role).toBe('USER');
  });

  // ============================================================================
  // Duplicate Prevention
  // ============================================================================

  it('should reject registration with duplicate email', async() => {
    const testData = getTestData();
    // First registration
    const request1 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response1 = await POST({ request: request1 });
    const data1 = await response1.json();
    createdUserIds.push(data1.user.id);

    // Second registration with same email
    const request2 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: 'Another User',
        handle: generateUniqueHandle('another'),
      }),
    });

    const response2 = await POST({ request: request2 });
    expect(response2.status).toBe(HTTP_BAD_REQUEST);

    const data2 = await response2.json();
    expect(data2.error).toBe('User already exists');
  });

  it('should reject registration with duplicate handle', async() => {
    const testData = getTestData();
    // First registration
    const request1 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response1 = await POST({ request: request1 });
    const data1 = await response1.json();
    createdUserIds.push(data1.user.id);

    // Second registration with same handle
    const request2 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: generateUniqueEmail('different'),
        password: TEST_PASSWORD,
        name: 'Different User',
        handle: testData.handle,
      }),
    });

    const response2 = await POST({ request: request2 });
    expect(response2.status).toBe(HTTP_BAD_REQUEST);

    const data2 = await response2.json();
    expect(data2.error).toBe('User already exists');
  });

  it('should not create user or session on duplicate email', async() => {
    const testData = getTestData();
    // First registration
    const request1 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response1 = await POST({ request: request1 });
    const data1 = await response1.json();
    createdUserIds.push(data1.user.id);

    const userCountBefore = await db.user.count();

    // Try duplicate registration
    const request2 = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: 'Another Name',
        handle: generateUniqueHandle('another'),
      }),
    });

    await POST({ request: request2 });

    const userCountAfter = await db.user.count();
    expect(userCountAfter).toBe(userCountBefore);
  });

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should reject registration with invalid email format', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'invalid-email',
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with password shorter than 8 characters', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: 'a'.repeat(SHORT_PASSWORD_LENGTH),
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with handle shorter than 3 characters', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: 'a'.repeat(SHORT_HANDLE_LENGTH),
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with handle containing special characters', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: 'test@user!',
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with empty name', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: '',
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with name longer than 100 characters', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: 'a'.repeat(LONG_NAME_LENGTH),
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with handle longer than 30 characters', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
        handle: 'a'.repeat(LONG_HANDLE_LENGTH),
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with missing email', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: TEST_PASSWORD,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with missing password', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        name: testData.name,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with missing name', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        handle: testData.handle,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with missing handle', async() => {
    const testData = getTestData();
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testData.email,
        password: TEST_PASSWORD,
        name: testData.name,
      }),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });

  it('should reject registration with empty request body', async() => {
    const request = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST({ request });
    expect(response.status).toBe(HTTP_BAD_REQUEST);
  });
});
