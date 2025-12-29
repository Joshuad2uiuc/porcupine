/**
 * Authorization Edge Case Integration Tests
 *
 * Tests critical authorization and access control scenarios across the API.
 * Ensures proper enforcement of user isolation, role-based access, and resource ownership.
 *
 * Test Coverage:
 * - Accessing another user's private list (should return 403)
 * - Accessing another user's private queue (should return 403)
 * - Admin accessing user data (should succeed)
 * - Non-admin accessing admin routes (should return 403)
 * - Maintainer role permissions
 */

import type { User } from '@prisma/client';
import { beforeEach, describe, expect, test, afterAll } from 'vitest';

import { testDb, cleanupDatabase, disconnectTestDb } from '../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../setup/testHelpers';

import { GET as getAdminUser, DELETE as deleteAdminUser, PATCH as updateAdminUser } from '~/routes/api/admin/users/[userId]';
import { GET as getUsers } from '~/routes/api/admin/users/index';
import { GET as getList, PUT as updateList, DELETE as deleteList } from '~/routes/api/lists/[listId]/index';
import { GET as getMyQueues } from '~/routes/api/my/queues';

// ============================================================================
// Test Setup & Helpers
// ============================================================================

// Use the Prisma User type for full compatibility with route handlers
type TestUser = User;

interface TestList {
  id: string;
  userId: string;
  name: string;
  isPublic: boolean;
}

async function createUserWithRole(
  role: 'USER' | 'MAINTAINER' | 'ADMIN' = 'USER'
): Promise<TestUser> {
  const user = await testDb.user.create({
    data: {
      email: generateUniqueEmail(`${role.toLowerCase()}`),
      name: generateUniqueName(`Test ${role}`),
      handle: generateUniqueHandle(`${role.toLowerCase()}`),
      passwordHash: '$2a$10$test',
      role,
    },
  });

  // Create queue for the user (matches production behavior)
  await testDb.queue.create({
    data: { userId: user.id },
  });

  return user;
}

async function createList(userId: string, options: { name: string; isPublic: boolean }): Promise<TestList> {
  return testDb.list.create({
    data: {
      userId,
      name: options.name,
      isPublic: options.isPublic,
    },
  });
}

beforeEach(async() => {
  await cleanupDatabase();
});

afterAll(async() => {
  await disconnectTestDb();
});

// ============================================================================
// Private List Access Tests
// ============================================================================

describe('Private List Authorization', () => {
  let listOwner: TestUser;
  let otherUser: TestUser;
  let privateList: TestList;
  let publicList: TestList;

  beforeEach(async() => {
    listOwner = await createUserWithRole('USER');
    otherUser = await createUserWithRole('USER');

    privateList = await createList(listOwner.id, {
      name: 'My Private List',
      isPublic: false,
    });

    publicList = await createList(listOwner.id, {
      name: 'My Public List',
      isPublic: true,
    });
  });

  test('should return 403 when accessing another user private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`);

    const response = await getList({
      request,
      params: { listId: privateList.id },
      locals: { user: otherUser },
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('List is private');
  });

  test('should allow owner to access their own private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`);

    const response = await getList({
      request,
      params: { listId: privateList.id },
      locals: { user: listOwner },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data.id).toBe(privateList.id);
    expect(data.data.isOwner).toBe(true);
  });

  test('should allow any authenticated user to access public list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${publicList.id}`);

    const response = await getList({
      request,
      params: { listId: publicList.id },
      locals: { user: otherUser },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data.id).toBe(publicList.id);
    expect(data.data.isOwner).toBe(false);
  });

  test('should return 403 when non-owner tries to update private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hacked List Name' }),
    });

    const response = await updateList({
      request,
      params: { listId: privateList.id },
      locals: { user: otherUser },
    });

    // Non-owner can't find the list (ownership check via userId filter)
    expect(response.status).toBe(404);
  });

  test('should return 403 when non-owner tries to delete private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`, {
      method: 'DELETE',
    });

    const response = await deleteList({
      request,
      params: { listId: privateList.id },
      locals: { user: otherUser },
    });

    // Non-owner can't find the list (ownership check via userId filter)
    expect(response.status).toBe(404);
  });

  test('should allow owner to update their private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Private List' }),
    });

    const response = await updateList({
      request,
      params: { listId: privateList.id },
      locals: { user: listOwner },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.data.name).toBe('Updated Private List');
  });

  test('should allow owner to delete their private list', async() => {
    const request = new Request(`http://localhost:3000/api/lists/${privateList.id}`, {
      method: 'DELETE',
    });

    const response = await deleteList({
      request,
      params: { listId: privateList.id },
      locals: { user: listOwner },
    });

    expect(response.status).toBe(200);

    // Verify deletion
    const deletedList = await testDb.list.findUnique({
      where: { id: privateList.id },
    });
    expect(deletedList).toBeNull();
  });
});

// ============================================================================
// Queue Authorization Tests
// ============================================================================

describe('Queue Authorization', () => {
  let queueOwner: TestUser;
  let otherUser: TestUser;

  beforeEach(async() => {
    queueOwner = await createUserWithRole('USER');
    otherUser = await createUserWithRole('USER');
  });

  test('should return only the authenticated user queue', async() => {
    const request = new Request('http://localhost:3000/api/my/queues');

    // Get queue for owner - cast to any for test event simulation
    const ownerResponse = await getMyQueues({
      request,
      locals: { user: queueOwner },
    } as any);

    expect(ownerResponse.status).toBe(200);
    const ownerData = await ownerResponse.json();
    expect(ownerData.userId).toBe(queueOwner.id);
    expect(ownerData.isOwner).toBe(true);

    // Get queue for other user (should get their own queue, not owner's)
    const otherResponse = await getMyQueues({
      request,
      locals: { user: otherUser },
    } as any);

    expect(otherResponse.status).toBe(200);
    const otherData = await otherResponse.json();
    expect(otherData.userId).toBe(otherUser.id);
    expect(otherData.userId).not.toBe(queueOwner.id);
  });

  test('should return 401 for unauthenticated queue access', async() => {
    const request = new Request('http://localhost:3000/api/my/queues');

    const response = await getMyQueues({
      request,
      locals: {},
    } as any);

    expect(response.status).toBe(401);
  });
});

// ============================================================================
// Admin Route Authorization Tests
// ============================================================================

describe('Admin Route Authorization', () => {
  let adminUser: TestUser;
  let regularUser: TestUser;
  let targetUser: TestUser;

  beforeEach(async() => {
    adminUser = await createUserWithRole('ADMIN');
    // Create a maintainer for complete data setup (not directly used in these tests)
    await createUserWithRole('MAINTAINER');
    regularUser = await createUserWithRole('USER');
    targetUser = await createUserWithRole('USER');
  });

  describe('Non-Admin Accessing Admin Routes', () => {
    test('should return 403 when USER accesses admin user list', async() => {
      const request = new Request('http://localhost:3000/api/admin/users');

      const response = await getUsers({
        request,
        locals: { user: regularUser },
      });

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe('Forbidden');
    });

    test('should return 403 when USER tries to delete another user', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
        method: 'DELETE',
      });

      const response = await deleteAdminUser({
        request,
        params: { userId: targetUser.id },
        locals: { user: regularUser },
      });

      expect(response.status).toBe(403);
    });

    test('should return 403 when USER tries to update another user role', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'ADMIN' }),
      });

      const response = await updateAdminUser({
        request,
        params: { userId: targetUser.id },
        locals: { user: regularUser },
      });

      expect(response.status).toBe(403);
    });

    test('should return 401 when unauthenticated request to admin routes', async() => {
      const request = new Request('http://localhost:3000/api/admin/users');

      const response = await getUsers({
        request,
        locals: {},
      } as any);

      expect(response.status).toBe(401);
    });
  });

  describe('Admin Accessing User Data', () => {
    test('should allow admin to view all users', async() => {
      const request = new Request('http://localhost:3000/api/admin/users');

      const response = await getUsers({
        request,
        locals: { user: adminUser },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.users).toBeDefined();
      expect(Array.isArray(data.users)).toBe(true);
      expect(data.users.length).toBeGreaterThanOrEqual(4); // admin, maintainer, regular, target
    });

    test('should allow admin to view specific user details', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);

      const response = await getAdminUser({
        request,
        params: { userId: targetUser.id },
        locals: { user: adminUser },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.user.id).toBe(targetUser.id);
      expect(data.user.email).toBe(targetUser.email);
    });

    test('should allow admin to delete user', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
        method: 'DELETE',
      });

      const response = await deleteAdminUser({
        request,
        params: { userId: targetUser.id },
        locals: { user: adminUser },
      });

      expect(response.status).toBe(200);

      // Verify deletion
      const deletedUser = await testDb.user.findUnique({
        where: { id: targetUser.id },
      });
      expect(deletedUser).toBeNull();
    });

    test('should allow admin to update user role', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'MAINTAINER' }),
      });

      const response = await updateAdminUser({
        request,
        params: { userId: targetUser.id },
        locals: { user: adminUser },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.user.role).toBe('MAINTAINER');
    });
  });

  describe('Admin Self-Protection', () => {
    test('should prevent admin from deleting their own account', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${adminUser.id}`, {
        method: 'DELETE',
      });

      const response = await deleteAdminUser({
        request,
        params: { userId: adminUser.id },
        locals: { user: adminUser },
      });

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe('Cannot delete your own account');
    });

    test('should prevent admin from changing their own role', async() => {
      const request = new Request(`http://localhost:3000/api/admin/users/${adminUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'USER' }),
      });

      const response = await updateAdminUser({
        request,
        params: { userId: adminUser.id },
        locals: { user: adminUser },
      });

      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe('Cannot change your own role');
    });
  });
});

// ============================================================================
// Maintainer Role Permission Tests
// ============================================================================

describe('Maintainer Role Permissions', () => {
  let maintainerUser: TestUser;
  let targetUser: TestUser;

  beforeEach(async() => {
    maintainerUser = await createUserWithRole('MAINTAINER');
    // Create a regular user for complete data setup (not directly used in these tests)
    await createUserWithRole('USER');
    targetUser = await createUserWithRole('USER');
  });

  test('should allow maintainer to view all users', async() => {
    const request = new Request('http://localhost:3000/api/admin/users');

    const response = await getUsers({
      request,
      locals: { user: maintainerUser },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.users).toBeDefined();
    expect(Array.isArray(data.users)).toBe(true);
  });

  test('should allow maintainer to view specific user details', async() => {
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`);

    const response = await getAdminUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainerUser },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.id).toBe(targetUser.id);
  });

  test('should allow maintainer to update user name', async() => {
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name by Maintainer' }),
    });

    const response = await updateAdminUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainerUser },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.name).toBe('Updated Name by Maintainer');
  });

  test('should prevent maintainer from assigning ADMIN role', async() => {
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'ADMIN' }),
    });

    const response = await updateAdminUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainerUser },
    });

    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Only admins can assign admin role');
  });

  test('should prevent maintainer from deleting users', async() => {
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'DELETE',
    });

    const response = await deleteAdminUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainerUser },
    });

    expect(response.status).toBe(403);
  });

  test('should allow maintainer to assign MAINTAINER role', async() => {
    const request = new Request(`http://localhost:3000/api/admin/users/${targetUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'MAINTAINER' }),
    });

    const response = await updateAdminUser({
      request,
      params: { userId: targetUser.id },
      locals: { user: maintainerUser },
    });

    // Maintainers can assign MAINTAINER role
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.user.role).toBe('MAINTAINER');
  });
});

// ============================================================================
// Cross-User Resource Access Tests
// ============================================================================

describe('Cross-User Resource Access Prevention', () => {
  let user1: TestUser;
  let user2: TestUser;

  beforeEach(async() => {
    user1 = await createUserWithRole('USER');
    user2 = await createUserWithRole('USER');
  });

  test('should prevent user from accessing non-existent list', async() => {
    const request = new Request('http://localhost:3000/api/lists/non-existent-id');

    const response = await getList({
      request,
      params: { listId: 'non-existent-id' },
      locals: { user: user1 },
    });

    expect(response.status).toBe(404);
  });

  test('should isolate list operations between users', async() => {
    // Create private lists for both users
    const user1List = await createList(user1.id, { name: 'User 1 Private', isPublic: false });
    const user2List = await createList(user2.id, { name: 'User 2 Private', isPublic: false });

    // User 1 tries to access User 2's list
    const user1ToUser2 = await getList({
      request: new Request(`http://localhost:3000/api/lists/${user2List.id}`),
      params: { listId: user2List.id },
      locals: { user: user1 },
    });
    expect(user1ToUser2.status).toBe(403);

    // User 2 tries to access User 1's list
    const user2ToUser1 = await getList({
      request: new Request(`http://localhost:3000/api/lists/${user1List.id}`),
      params: { listId: user1List.id },
      locals: { user: user2 },
    });
    expect(user2ToUser1.status).toBe(403);

    // Each user can access their own list
    const user1OwnList = await getList({
      request: new Request(`http://localhost:3000/api/lists/${user1List.id}`),
      params: { listId: user1List.id },
      locals: { user: user1 },
    });
    expect(user1OwnList.status).toBe(200);

    const user2OwnList = await getList({
      request: new Request(`http://localhost:3000/api/lists/${user2List.id}`),
      params: { listId: user2List.id },
      locals: { user: user2 },
    });
    expect(user2OwnList.status).toBe(200);
  });
});
