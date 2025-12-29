/**
 * Integration Tests: Admin User Management API
 *
 * Purpose: Test admin-only user management endpoints for authorization,
 *          user creation, updating roles, and deletion
 * Testing Level: Integration (API + Database)
 * Duration: < 5 seconds
 *
 * Test Coverage:
 * - GET /api/admin/users - List all users (MAINTAINER/ADMIN only)
 * - POST /api/admin/users - Create new user (MAINTAINER/ADMIN only)
 * - GET /api/admin/users/[userId] - Get user details (MAINTAINER/ADMIN only)
 * - PATCH /api/admin/users/[userId] - Update user (MAINTAINER/ADMIN only)
 * - DELETE /api/admin/users/[userId] - Delete user (ADMIN only)
 */

import { beforeEach, describe, expect, test } from 'vitest';

import { testDb, cleanupDatabase } from '../../../setup/testDb';

import { GET as getUser, PATCH as updateUser, DELETE as deleteUser } from '~/routes/api/admin/users/[userId]';
import { GET as getUsers, POST as createUser } from '~/routes/api/admin/users/index';

// Constants for test data
const TEST_EMAIL = 'test@example.com';
const ADMIN_EMAIL = 'admin@example.com';
const MAINTAINER_EMAIL = 'maintainer@example.com';
const USER_EMAIL = 'user@example.com';
const NEW_USER_EMAIL = 'newuser@example.com';

// ============================================================================
// Test Setup & Helpers
// ============================================================================

beforeEach(async() => {
  await cleanupDatabase();
});

/**
 * Helper to create a user for authenticated requests
 */
async function createUserWithAuth(
  email: string,
  role: 'USER' | 'MAINTAINER' | 'ADMIN' = 'USER'
) {
  return testDb.user.create({
    data: {
      email,
      name: `Test ${role}`,
      handle: email.split('@')[0]!,
      passwordHash: '$2a$10$test',
      role,
    },
  });
}

// ============================================================================
// GET /api/admin/users - List All Users
// ============================================================================

describe('GET /api/admin/users - List Users', () => {
  test('returns 401 when not authenticated', async() => {
    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: {} } as any);
    expect(response.status).toBe(401);
  });

  test('returns 403 when user has USER role', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: { user } });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Forbidden');
  });

  test('returns user list when authenticated as MAINTAINER', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    await createUserWithAuth(USER_EMAIL, 'USER');
    await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: { user: maintainer } });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.users).toBeDefined();
    expect(Array.isArray(data.users)).toBe(true);
    expect(data.users.length).toBe(3);
  });

  test('returns user list when authenticated as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: { user: admin } });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.users).toBeDefined();
    expect(data.users.length).toBe(2);
  });

  test('returns users with correct data structure', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: { user: admin } });

    const data = await response.json();
    const user = data.users[0];

    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('name');
    expect(user).toHaveProperty('handle');
    expect(user).toHaveProperty('role');
    expect(user).toHaveProperty('createdAt');
    expect(user).toHaveProperty('_count');
    expect(user._count).toHaveProperty('posts');
    expect(user._count).toHaveProperty('lists');
    expect(user._count).toHaveProperty('queues');
    expect(user._count).toHaveProperty('followers');
    expect(user._count).toHaveProperty('following');
    expect(user._count).toHaveProperty('sessions');
  });

  test('returns users ordered by creation date (newest first)', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    await createUserWithAuth('first@example.com', 'USER');
    await new Promise(resolve => setTimeout(resolve, 10));
    await createUserWithAuth('second@example.com', 'USER');

    const request = new Request('http://localhost:3000/api/admin/users');
    const response = await getUsers({ request, locals: { user: admin } });

    const data = await response.json();
    const createdDates = data.users.map((u: { createdAt: string }) => new Date(u.createdAt));

    expect(createdDates[0].getTime()).toBeGreaterThanOrEqual(createdDates[1].getTime());
  });
});

// ============================================================================
// POST /api/admin/users - Create User
// ============================================================================

describe('POST /api/admin/users - Create User', () => {
  test('returns 401 when not authenticated', async() => {
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: 'newuser',
      }),
    });

    const response = await createUser({ request, locals: {} } as any);
    expect(response.status).toBe(401);
  });

  test('returns 403 when user has USER role', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: 'newuser',
      }),
    });

    const response = await createUser({ request, locals: { user } });
    expect(response.status).toBe(403);
  });

  test('creates user successfully as MAINTAINER', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: 'newuser',
      }),
    });

    const response = await createUser({ request, locals: { user: maintainer } });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe(NEW_USER_EMAIL);
    expect(data.user.name).toBe('New User');
    expect(data.user.handle).toBe('newuser');
    expect(data.user.role).toBe('USER');
    expect(data.message).toContain('User created successfully');
  });

  test('creates user successfully as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: 'newuser',
        role: 'MAINTAINER',
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.role).toBe('MAINTAINER');
  });

  test('returns 400 when email is missing', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'New User',
        handle: 'newuser',
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Email');
  });

  test('returns 400 when name is missing', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        handle: 'newuser',
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Name');
  });

  test('returns 400 when handle is missing', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Handle');
  });

  test('returns 400 when email already exists', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    await createUserWithAuth(TEST_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_EMAIL,
        name: 'Duplicate User',
        handle: 'duplicate',
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe('Email already exists');
  });

  test('returns 400 when handle already exists', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const existingUser = await createUserWithAuth(TEST_EMAIL, 'USER');

    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: existingUser.handle,
      }),
    });

    const response = await createUser({ request, locals: { user: admin } });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe('Handle already exists');
  });

  test('creates user with empty password hash (requires reset)', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const request = new Request('http://localhost:3000/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: NEW_USER_EMAIL,
        name: 'New User',
        handle: 'newuser',
      }),
    });

    await createUser({ request, locals: { user: admin } });

    const createdUser = await testDb.user.findUnique({
      where: { email: NEW_USER_EMAIL },
    });

    expect(createdUser).toBeDefined();
    expect(createdUser?.passwordHash).toBe('');
  });
});

// ============================================================================
// GET /api/admin/users/[userId] - Get User Details
// ============================================================================

describe('GET /api/admin/users/[userId] - Get User Details', () => {
  test('returns 401 when not authenticated', async() => {
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);
    const response = await getUser({ request, params: { userId: targetUser.id }, locals: {} } as any);
    expect(response.status).toBe(401);
  });

  test('returns 403 when user has USER role', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');
    const request = new Request(`http://localhost:3000/api/admin/users/${user.id}`);
    const response = await getUser({ request, params: { userId: user.id }, locals: { user } });

    expect(response.status).toBe(403);
  });

  test('returns user details when authenticated as MAINTAINER', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);
    const response = await getUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainer }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.id).toBe(targetUser.id);
    expect(data.user.email).toBe(targetUser.email);
  });

  test('returns user details when authenticated as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);
    const response = await getUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.id).toBe(targetUser.id);
  });

  test('returns 404 when user does not exist', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/admin/users/nonexistent-id');
    const response = await getUser({
      request,
      params: { userId: 'nonexistent-id' },
      locals: { user: admin }
    });

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe('User not found');
  });

  test('returns user with activity counts', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);
    const response = await getUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    const data = await response.json();
    expect(data.user._count).toBeDefined();
    expect(data.user._count).toHaveProperty('posts');
    expect(data.user._count).toHaveProperty('lists');
    expect(data.user._count).toHaveProperty('queues');
  });
});

// ============================================================================
// PATCH /api/admin/users/[userId] - Update User
// ============================================================================

describe('PATCH /api/admin/users/[userId] - Update User', () => {
  test('returns 401 when not authenticated', async() => {
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name' }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: {}
    } as any);

    expect(response.status).toBe(401);
  });

  test('returns 403 when user has USER role', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name' }),
    });

    const response = await updateUser({
      request,
      params: { userId: user.id },
      locals: { user }
    });

    expect(response.status).toBe(403);
  });

  test('updates user name as MAINTAINER', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name' }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainer }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.name).toBe('Updated Name');
    expect(data.message).toBe('User updated successfully');
  });

  test('updates user handle as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: 'newhandle' }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.handle).toBe('newhandle');
  });

  test('updates user role as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'MAINTAINER' }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.role).toBe('MAINTAINER');
  });

  test('returns 403 when MAINTAINER tries to assign ADMIN role', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN' }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainer }
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Only admins can assign admin role');
  });

  test('returns 403 when trying to change own role', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request(`http://localhost:3000/api/admin/users/${admin.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'USER' }),
    });

    const response = await updateUser({
      request,
      params: { userId: admin.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Cannot change your own role');
  });

  test('returns 400 when handle already exists', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const user1 = await createUserWithAuth('user1@example.com', 'USER');
    const user2 = await createUserWithAuth('user2@example.com', 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${user1.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: user2.handle }),
    });

    const response = await updateUser({
      request,
      params: { userId: user1.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe('Handle already exists');
  });

  test('allows updating to same handle (no conflict)', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle: targetUser.handle }),
    });

    const response = await updateUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(200);
  });
});

// ============================================================================
// DELETE /api/admin/users/[userId] - Delete User
// ============================================================================

describe('DELETE /api/admin/users/[userId] - Delete User', () => {
  test('returns 401 when not authenticated', async() => {
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: targetUser.id },
      locals: {}
    } as any);

    expect(response.status).toBe(401);
  });

  test('returns 403 when user has USER role', async() => {
    const user = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${user.id}`, {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: user.id },
      locals: { user }
    });

    expect(response.status).toBe(403);
  });

  test('returns 403 when user has MAINTAINER role', async() => {
    const maintainer = await createUserWithAuth(MAINTAINER_EMAIL, 'MAINTAINER');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainer }
    });

    expect(response.status).toBe(403);
  });

  test('deletes user successfully as ADMIN', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');
    const targetUser = await createUserWithAuth(USER_EMAIL, 'USER');

    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.message).toBe('User deleted successfully');

    const deletedUser = await testDb.user.findUnique({
      where: { id: targetUser.id },
    });
    expect(deletedUser).toBeNull();
  });

  test('returns 403 when trying to delete own account', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request(`http://localhost:3000/api/admin/users/${admin.id}`, {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: admin.id },
      locals: { user: admin }
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Cannot delete your own account');
  });

  test('returns 404 when user does not exist', async() => {
    const admin = await createUserWithAuth(ADMIN_EMAIL, 'ADMIN');

    const request = new Request('http://localhost:3000/api/admin/users/nonexistent-id', {
      method: 'DELETE',
    });

    const response = await deleteUser({
      request,
      params: { userId: 'nonexistent-id' },
      locals: { user: admin }
    });

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBe('User not found');
  });
});
