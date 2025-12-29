/**
 * Profile API Integration Tests
 *
 * Tests the /api/profile endpoint with real database interactions.
 * Validates profile retrieval and update logic.
 *
 * Testing Level: Integration (API routes with database)
 * Duration: < 10 seconds
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { testDb as db } from '../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../setup/testHelpers';

import { hashPassword } from '~/lib/auth';
import { GET, PUT } from '~/routes/api/profile';

// Test constants
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;

// Helper to create mock event with authenticated user
interface MockEvent {
  request: Request;
  locals: {
    user: {
      id: string;
      email: string;
      name: string;
      handle: string;
      role: string;
    };
  };
}

describe('Profile API Integration Tests', () => {
  let testUserId: string;
  let testUserEmail: string;
  let testUserHandle: string;
  let testUserName: string;

  // Setup: Create a test user before each test
  beforeEach(async() => {
    testUserEmail = generateUniqueEmail('profile');
    testUserHandle = generateUniqueHandle('profiletest');
    testUserName = generateUniqueName('Profile Test User');

    const passwordHash = await hashPassword('securepass123');
    const user = await db.user.create({
      data: {
        email: testUserEmail,
        passwordHash,
        name: testUserName,
        handle: testUserHandle,
      },
    });
    testUserId = user.id;
  });

  // Cleanup: Delete test user and related data after each test
  afterEach(async() => {
    if (testUserId) {
      // Delete related data first
      await db.post.deleteMany({ where: { userId: testUserId } });
      await db.follow.deleteMany({
        where: {
          OR: [
            { followerId: testUserId },
            { followingId: testUserId }
          ]
        }
      });
      await db.session.deleteMany({ where: { userId: testUserId } });
      await db.user.delete({ where: { id: testUserId } });
    }
  });

  // ============================================================================
  // GET /api/profile - Success Cases
  // ============================================================================

  describe('GET /api/profile', () => {
    it('should return user profile with correct data', async() => {
      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'GET',
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toMatchObject({
        id: testUserId,
        email: testUserEmail,
        name: testUserName,
        handle: testUserHandle,
        displayName: testUserName,
        followers: 0,
        following: 0,
        posts: 0,
        isOwnProfile: true
      });
      // createdAt should be a Date object, joinDate should be ISO string
      expect(data.createdAt).toBeDefined();
      expect(data.joinDate).toBeDefined();
      expect(typeof data.joinDate).toBe('string');
    });

    it('should return correct follower and following counts', async() => {
      // Create another user to follow
      const otherUserEmail = generateUniqueEmail('other');
      const otherUserHandle = generateUniqueHandle('other');
      const otherUser = await db.user.create({
        data: {
          email: otherUserEmail,
          passwordHash: await hashPassword('pass'),
          name: 'Other User',
          handle: otherUserHandle,
        },
      });

      // Create follow relationships
      await db.follow.create({
        data: {
          followerId: testUserId,
          followingId: otherUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: otherUser.id,
          followingId: testUserId
        }
      });

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile'),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      const data = await response.json();

      expect(data.followers).toBe(1);
      expect(data.following).toBe(1);

      // Cleanup other user
      await db.follow.deleteMany({
        where: {
          OR: [
            { followerId: otherUser.id },
            { followingId: otherUser.id }
          ]
        }
      });
      await db.user.delete({ where: { id: otherUser.id } });
    });

    it('should return correct post count', async() => {
      // Create a content item
      const content = await db.content.create({
        data: {
          title: 'Test Article',
          type: 'ARTICLE',
          firstCatalogedBy: testUserId
        }
      });

      // Create posts for the user
      await db.post.createMany({
        data: [
          {
            userId: testUserId,
            contentId: content.id,
            actionType: 'READ'
          },
          {
            userId: testUserId,
            contentId: content.id,
            actionType: 'QUEUED'
          }
        ]
      });

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile'),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      const data = await response.json();

      expect(data.posts).toBe(2);

      // Cleanup
      await db.post.deleteMany({ where: { userId: testUserId } });
      await db.content.delete({ where: { id: content.id } });
    });
  });

  // ============================================================================
  // PUT /api/profile - Success Cases
  // ============================================================================

  describe('PUT /api/profile', () => {
    it('should update user profile with valid data', async() => {
      const newName = generateUniqueName('Updated User');
      const newEmail = generateUniqueEmail('updated');
      const newHandle = generateUniqueHandle('updated');

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newName,
            email: newEmail,
            handle: newHandle
          })
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await PUT(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.profile).toMatchObject({
        id: testUserId,
        name: newName,
        email: newEmail,
        handle: newHandle
      });

      // Verify database was updated
      const updatedUser = await db.user.findUnique({
        where: { id: testUserId }
      });
      expect(updatedUser?.name).toBe(newName);
      expect(updatedUser?.email).toBe(newEmail);
      expect(updatedUser?.handle).toBe(newHandle);
    });

    it('should allow updating only name', async() => {
      const newName = generateUniqueName('Only Name Updated');

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newName,
            email: testUserEmail,
            handle: testUserHandle
          })
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await PUT(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.profile.name).toBe(newName);
      expect(data.profile.email).toBe(testUserEmail);
      expect(data.profile.handle).toBe(testUserHandle);
    });

    // ============================================================================
    // PUT /api/profile - Validation Failures
    // ============================================================================

    it('should reject update with duplicate handle', async() => {
      // Create another user with a specific handle
      const otherHandle = generateUniqueHandle('taken');
      const otherUser = await db.user.create({
        data: {
          email: generateUniqueEmail('other'),
          passwordHash: await hashPassword('pass'),
          name: 'Other User',
          handle: otherHandle,
        },
      });

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: testUserName,
            email: testUserEmail,
            handle: otherHandle // Try to use taken handle
          })
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await PUT(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Handle is already taken');

      // Cleanup
      await db.user.delete({ where: { id: otherUser.id } });
    });

    it('should reject update with duplicate email', async() => {
      // Create another user with a specific email
      const otherEmail = generateUniqueEmail('taken');
      const otherUser = await db.user.create({
        data: {
          email: otherEmail,
          passwordHash: await hashPassword('pass'),
          name: 'Other User',
          handle: generateUniqueHandle('other'),
        },
      });

      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: testUserName,
            email: otherEmail, // Try to use taken email
            handle: testUserHandle
          })
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await PUT(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Email is already taken');

      // Cleanup
      await db.user.delete({ where: { id: otherUser.id } });
    });

    it('should reject update with invalid email format', async() => {
      const event: MockEvent = {
        request: new Request('http://localhost:3000/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: testUserName,
            email: 'not-an-email',
            handle: testUserHandle
          })
        }),
        locals: {
          user: {
            id: testUserId,
            email: testUserEmail,
            name: testUserName,
            handle: testUserHandle,
            role: 'USER'
          }
        }
      };

      const response = await PUT(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Invalid input data');
    });
  });
});
