/**
 * Follow-related API Integration Tests
 *
 * Tests the /api/users/:userId/follow, /unfollow, /followers, and /following endpoints
 * with real database interactions.
 *
 * Testing Level: Integration (API routes with database)
 * Duration: < 15 seconds
 */

import type { User } from '@prisma/client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { testDb as db } from '../../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../../setup/testHelpers';

import { hashPassword } from '~/lib/auth';
import { POST as followUser } from '~/routes/api/users/[userId]/follow';
import { GET as getFollowers } from '~/routes/api/users/[userId]/followers';
import { GET as getFollowing } from '~/routes/api/users/[userId]/following';
import { POST as unfollowUser } from '~/routes/api/users/[userId]/unfollow';

// Test constants
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;

interface TestUser {
  id: string;
  email: string;
  name: string;
  handle: string;
}

describe('Follow-related API Integration Tests', () => {
  let currentUser: TestUser;
  let targetUser: TestUser;
  let thirdUser: TestUser;
  const createdUserIds: string[] = [];

  // Setup: Create test users before each test
  beforeEach(async() => {
    const currentUserEmail = generateUniqueEmail('current');
    const currentUserHandle = generateUniqueHandle('current');
    const currentUserName = generateUniqueName('Current User');

    const targetUserEmail = generateUniqueEmail('target');
    const targetUserHandle = generateUniqueHandle('target');
    const targetUserName = generateUniqueName('Target User');

    const thirdUserEmail = generateUniqueEmail('third');
    const thirdUserHandle = generateUniqueHandle('third');
    const thirdUserName = generateUniqueName('Third User');

    const passwordHash = await hashPassword('securepass123');

    const currentUserRecord = await db.user.create({
      data: {
        email: currentUserEmail,
        passwordHash,
        name: currentUserName,
        handle: currentUserHandle,
      },
    });

    const targetUserRecord = await db.user.create({
      data: {
        email: targetUserEmail,
        passwordHash,
        name: targetUserName,
        handle: targetUserHandle,
      },
    });

    const thirdUserRecord = await db.user.create({
      data: {
        email: thirdUserEmail,
        passwordHash,
        name: thirdUserName,
        handle: thirdUserHandle,
      },
    });

    currentUser = {
      id: currentUserRecord.id,
      email: currentUserEmail,
      name: currentUserName,
      handle: currentUserHandle,
    };

    targetUser = {
      id: targetUserRecord.id,
      email: targetUserEmail,
      name: targetUserName,
      handle: targetUserHandle,
    };

    thirdUser = {
      id: thirdUserRecord.id,
      email: thirdUserEmail,
      name: thirdUserName,
      handle: thirdUserHandle,
    };

    createdUserIds.push(currentUser.id, targetUser.id, thirdUser.id);
  });

  // Cleanup: Delete follow relationships first, then users
  afterEach(async() => {
    // Clean up follow relationships first
    await db.follow.deleteMany({
      where: {
        OR: [
          { followerId: { in: createdUserIds } },
          { followingId: { in: createdUserIds } }
        ]
      }
    });

    // Clean up sessions
    await db.session.deleteMany({
      where: { userId: { in: createdUserIds } }
    });

    // Delete users
    await db.user.deleteMany({
      where: { id: { in: createdUserIds } }
    });

    // Clear the array
    createdUserIds.length = 0;
  });

  // ============================================================================
  // POST /api/users/:userId/follow - Follow User
  // ============================================================================

  describe('POST /api/users/:userId/follow - Follow User', () => {
    it('should successfully create a follow relationship', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/follow', {
          method: 'POST',
        }),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toMatchObject({
        success: true,
        message: 'Successfully followed user',
        followerCount: 1,
        followingCount: 0
      });

      // Verify database state
      const followRecord = await db.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUser.id,
            followingId: targetUser.id
          }
        }
      });

      expect(followRecord).toBeTruthy();
      expect(followRecord?.followerId).toBe(currentUser.id);
      expect(followRecord?.followingId).toBe(targetUser.id);
    });

    it('should return correct follower and following counts', async() => {
      // Create pre-existing followers for target user
      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      // Create pre-existing following for target user
      await db.follow.create({
        data: {
          followerId: targetUser.id,
          followingId: thirdUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/follow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      const data = await response.json();

      // Target user now has 2 followers (third + current) and is following 1 (third)
      expect(data.followerCount).toBe(2);
      expect(data.followingCount).toBe(1);
    });

    it('should reject following yourself', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/follow'),
        params: { userId: currentUser.id }, // Same as current user
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Cannot follow yourself');

      // Verify no follow record was created
      const followCount = await db.follow.count({
        where: { followerId: currentUser.id }
      });
      expect(followCount).toBe(0);
    });

    it('should reject following non-existent user', async() => {
      const nonExistentUserId = 'non-existent-user-id-12345';

      const event = {
        request: new Request('http://localhost:3000/api/users/follow'),
        params: { userId: nonExistentUserId },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      expect(response.status).toBe(HTTP_NOT_FOUND);

      const data = await response.json();
      expect(data.error).toBe('User not found');
    });

    it('should reject duplicate follow relationship', async() => {
      // Create existing follow relationship
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/follow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Already following this user');

      // Verify only one follow record exists
      const followCount = await db.follow.count({
        where: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });
      expect(followCount).toBe(1);
    });

    it('should allow mutual following', async() => {
      // Target user follows current user
      await db.follow.create({
        data: {
          followerId: targetUser.id,
          followingId: currentUser.id
        }
      });

      // Current user follows target user
      const event = {
        request: new Request('http://localhost:3000/api/users/follow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await followUser(event as Parameters<typeof followUser>[0]);
      expect(response.status).toBe(HTTP_OK);

      // Verify both relationships exist
      const mutualFollows = await db.follow.findMany({
        where: {
          OR: [
            { followerId: currentUser.id, followingId: targetUser.id },
            { followerId: targetUser.id, followingId: currentUser.id }
          ]
        }
      });

      expect(mutualFollows).toHaveLength(2);
    });
  });

  // ============================================================================
  // POST /api/users/:userId/unfollow - Unfollow User
  // ============================================================================

  describe('POST /api/users/:userId/unfollow - Unfollow User', () => {
    it('should successfully remove a follow relationship', async() => {
      // Create follow relationship first
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow', {
          method: 'POST',
        }),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await unfollowUser(event as Parameters<typeof unfollowUser>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toMatchObject({
        success: true,
        message: 'Successfully unfollowed user',
        followerCount: 0,
        followingCount: 0
      });

      // Verify database state
      const followRecord = await db.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUser.id,
            followingId: targetUser.id
          }
        }
      });

      expect(followRecord).toBeNull();
    });

    it('should return correct counts after unfollow', async() => {
      // Create follow relationships
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await unfollowUser(event as Parameters<typeof unfollowUser>[0]);
      const data = await response.json();

      // Target user now has 1 follower (only third user)
      expect(data.followerCount).toBe(1);
      expect(data.followingCount).toBe(0);
    });

    it('should reject unfollowing yourself', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await unfollowUser(event as Parameters<typeof unfollowUser>[0]);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Cannot unfollow yourself');
    });

    it('should reject unfollowing non-existent user', async() => {
      const nonExistentUserId = 'non-existent-user-id-12345';

      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow'),
        params: { userId: nonExistentUserId },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await unfollowUser(event as Parameters<typeof unfollowUser>[0]);
      expect(response.status).toBe(HTTP_NOT_FOUND);

      const data = await response.json();
      expect(data.error).toBe('User not found');
    });

    it('should reject unfollowing when not following', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await unfollowUser(event as Parameters<typeof unfollowUser>[0]);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      expect(data.error).toBe('Not following this user');
    });

    it('should only remove one direction of mutual follow', async() => {
      // Create mutual follow
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: targetUser.id,
          followingId: currentUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/unfollow'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      await unfollowUser(event as Parameters<typeof unfollowUser>[0]);

      // Verify only one direction was removed
      const remainingFollow = await db.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: targetUser.id,
            followingId: currentUser.id
          }
        }
      });

      expect(remainingFollow).toBeTruthy();

      const removedFollow = await db.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUser.id,
            followingId: targetUser.id
          }
        }
      });

      expect(removedFollow).toBeNull();
    });
  });

  // ============================================================================
  // GET /api/users/:userId/followers - Get Followers
  // ============================================================================

  describe('GET /api/users/:userId/followers - Get Followers', () => {
    it('should return empty array when user has no followers', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/followers', {
          method: 'GET',
        }),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowers(event as Parameters<typeof getFollowers>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toEqual([]);
    });

    it('should return list of followers with correct structure', async() => {
      // Create follow relationships
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/followers'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowers(event as Parameters<typeof getFollowers>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toHaveLength(2);

      // Check structure of returned data
      const follower = data.find((f: { id: string }) => f.id === currentUser.id);
      expect(follower).toBeDefined();
      expect(follower).toHaveProperty('id', currentUser.id);
      expect(follower).toHaveProperty('name', currentUser.name);
      expect(follower).toHaveProperty('displayName', currentUser.name);
      expect(follower).toHaveProperty('handle', currentUser.handle);
      expect(follower).toHaveProperty('joinDate');
      expect(follower).toHaveProperty('followers');
      expect(follower).toHaveProperty('following');
      expect(follower).toHaveProperty('isFollowing');
      expect(typeof follower.followers).toBe('number');
      expect(typeof follower.following).toBe('number');
      expect(typeof follower.isFollowing).toBe('boolean');
    });

    it('should indicate which followers the current user is following', async() => {
      // Current user follows target user (makes current user a follower of target)
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      // Third user also follows target user
      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      // Current user also follows third user (mutual)
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: thirdUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/followers'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowers(event as Parameters<typeof getFollowers>[0]);
      const data = await response.json();

      const thirdUserFollower = data.find((f: { id: string }) => f.id === thirdUser.id);
      expect(thirdUserFollower.isFollowing).toBe(true);

      // Current user cannot follow themselves, so isFollowing should be false
      const currentUserFollower = data.find((f: { id: string }) => f.id === currentUser.id);
      expect(currentUserFollower.isFollowing).toBe(false);
    });

    it('should include email only when viewing own profile followers', async() => {
      // Third user follows current user
      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: currentUser.id
        }
      });

      // View own followers
      const ownEvent = {
        request: new Request('http://localhost:3000/api/users/followers'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const ownResponse = await getFollowers(ownEvent as Parameters<typeof getFollowers>[0]);
      const ownData = await ownResponse.json();
      const followerInOwnProfile = ownData.find((f: { id: string }) => f.id === thirdUser.id);
      expect(followerInOwnProfile).toHaveProperty('email', thirdUser.email);

      // View other user's followers
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      const otherEvent = {
        request: new Request('http://localhost:3000/api/users/followers'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const otherResponse = await getFollowers(otherEvent as Parameters<typeof getFollowers>[0]);
      const otherData = await otherResponse.json();
      const followerInOtherProfile = otherData.find((f: { id: string }) => f.id === currentUser.id);
      expect(followerInOtherProfile).not.toHaveProperty('email');
    });

    it('should return followers ordered by follow date (most recent first)', async() => {
      // Create follows at different times
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));

      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/followers'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowers(event as Parameters<typeof getFollowers>[0]);
      const data = await response.json();

      // Most recent follower should be first
      expect(data[0].id).toBe(thirdUser.id);
      expect(data[1].id).toBe(currentUser.id);
    });
  });

  // ============================================================================
  // GET /api/users/:userId/following - Get Following
  // ============================================================================

  describe('GET /api/users/:userId/following - Get Following', () => {
    it('should return empty array when user is not following anyone', async() => {
      const event = {
        request: new Request('http://localhost:3000/api/users/following', {
          method: 'GET',
        }),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowing(event as Parameters<typeof getFollowing>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toEqual([]);
    });

    it('should return list of users being followed with correct structure', async() => {
      // Create follow relationships
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: thirdUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowing(event as Parameters<typeof getFollowing>[0]);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data).toHaveLength(2);

      // Check structure of returned data
      const followedUser = data.find((f: { id: string }) => f.id === targetUser.id);
      expect(followedUser).toBeDefined();
      expect(followedUser).toHaveProperty('id', targetUser.id);
      expect(followedUser).toHaveProperty('name', targetUser.name);
      expect(followedUser).toHaveProperty('displayName', targetUser.name);
      expect(followedUser).toHaveProperty('handle', targetUser.handle);
      expect(followedUser).toHaveProperty('joinDate');
      expect(followedUser).toHaveProperty('followers');
      expect(followedUser).toHaveProperty('following');
      expect(followedUser).toHaveProperty('isFollowing');
      expect(typeof followedUser.followers).toBe('number');
      expect(typeof followedUser.following).toBe('number');
    });

    it('should mark all users as isFollowing true (since they are in following list)', async() => {
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: thirdUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowing(event as Parameters<typeof getFollowing>[0]);
      const data = await response.json();

      // All users in the following list should have isFollowing = true
      data.forEach((user: { isFollowing: boolean }) => {
        expect(user.isFollowing).toBe(true);
      });
    });

    it('should include email only when viewing own following list', async() => {
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      // View own following list
      const ownEvent = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const ownResponse = await getFollowing(ownEvent as Parameters<typeof getFollowing>[0]);
      const ownData = await ownResponse.json();
      const userInOwnList = ownData.find((f: { id: string }) => f.id === targetUser.id);
      expect(userInOwnList).toHaveProperty('email', targetUser.email);

      // View other user's following list
      await db.follow.create({
        data: {
          followerId: targetUser.id,
          followingId: thirdUser.id
        }
      });

      const otherEvent = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: targetUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const otherResponse = await getFollowing(otherEvent as Parameters<typeof getFollowing>[0]);
      const otherData = await otherResponse.json();
      const userInOtherList = otherData.find((f: { id: string }) => f.id === thirdUser.id);
      expect(userInOtherList).not.toHaveProperty('email');
    });

    it('should return following ordered by follow date (most recent first)', async() => {
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));

      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: thirdUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowing(event as Parameters<typeof getFollowing>[0]);
      const data = await response.json();

      // Most recent follow should be first
      expect(data[0].id).toBe(thirdUser.id);
      expect(data[1].id).toBe(targetUser.id);
    });

    it('should correctly count followers and following for each user', async() => {
      // Current user follows target and third
      await db.follow.create({
        data: {
          followerId: currentUser.id,
          followingId: targetUser.id
        }
      });

      // Target user follows third user
      await db.follow.create({
        data: {
          followerId: targetUser.id,
          followingId: thirdUser.id
        }
      });

      // Third user follows target user (makes target have 1 follower)
      await db.follow.create({
        data: {
          followerId: thirdUser.id,
          followingId: targetUser.id
        }
      });

      const event = {
        request: new Request('http://localhost:3000/api/users/following'),
        params: { userId: currentUser.id },
        locals: {
          user: {
            id: currentUser.id,
            email: currentUser.email,
            name: currentUser.name,
            handle: currentUser.handle,
            role: 'USER'
          } as User
        }
      };

      const response = await getFollowing(event as Parameters<typeof getFollowing>[0]);
      const data = await response.json();

      const targetUserData = data.find((f: { id: string }) => f.id === targetUser.id);
      // Target user has 2 followers (current + third) and follows 1 (third)
      expect(targetUserData.followers).toBe(2);
      expect(targetUserData.following).toBe(1);
    });
  });
});
