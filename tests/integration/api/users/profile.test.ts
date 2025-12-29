/**
 * User Profile API Integration Tests
 *
 * Tests the /api/users/:userId endpoint with real database interactions.
 * Validates user profile retrieval, privacy controls, and relationship data.
 */

import type { User } from '@prisma/client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET } from '~/routes/api/users/[userId]';

// Test constants
const TEST_USER_EMAIL = 'profile-test@example.com';
const TEST_USER_PASSWORD = 'securepass123';
const TEST_USER_NAME = 'Profile Test User';
const TEST_USER_HANDLE = 'profiletest';

const OTHER_USER_EMAIL = 'other-user@example.com';
const OTHER_USER_PASSWORD = 'otherpass123';
const OTHER_USER_NAME = 'Other Test User';
const OTHER_USER_HANDLE = 'otheruser';

const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;

describe('GET /api/users/:userId', () => {
  let testUserId: string;
  let otherUserId: string;
  let testContentId: string;
  let passwordHash: string;

  // Setup: Create test users before each test
  beforeEach(async() => {
    passwordHash = await hashPassword(TEST_USER_PASSWORD);

    const testUser = await db.user.create({
      data: {
        email: TEST_USER_EMAIL,
        passwordHash,
        name: TEST_USER_NAME,
        handle: TEST_USER_HANDLE,
      },
    });
    testUserId = testUser.id;

    const otherPasswordHash = await hashPassword(OTHER_USER_PASSWORD);
    const otherUser = await db.user.create({
      data: {
        email: OTHER_USER_EMAIL,
        passwordHash: otherPasswordHash,
        name: OTHER_USER_NAME,
        handle: OTHER_USER_HANDLE,
      },
    });
    otherUserId = otherUser.id;

    // Create test content for posts
    const content = await db.content.create({
      data: {
        title: 'Test Content for Profile Posts',
        type: 'ARTICLE',
        description: 'Test content for post creation',
        firstCatalogedBy: testUserId,
      },
    });
    testContentId = content.id;
  });

  // Cleanup: Delete test users and related data after each test
  afterEach(async() => {
    // Delete follows first due to foreign key constraints
    await db.follow.deleteMany({
      where: {
        OR: [
          { followerId: testUserId },
          { followerId: otherUserId },
          { followingId: testUserId },
          { followingId: otherUserId },
        ],
      },
    });

    // Delete posts
    await db.post.deleteMany({
      where: {
        OR: [{ userId: testUserId }, { userId: otherUserId }],
      },
    });

    // Delete sessions
    await db.session.deleteMany({
      where: {
        OR: [{ userId: testUserId }, { userId: otherUserId }],
      },
    });

    // Delete content
    if (testContentId) {
      await db.content.delete({
        where: { id: testContentId },
      });
    }

    // Delete users
    if (testUserId) {
      await db.user.delete({
        where: { id: testUserId },
      });
    }
    if (otherUserId) {
      await db.user.delete({
        where: { id: otherUserId },
      });
    }
  });

  // Helper function to create mock event
  const createMockEvent = (userId: string, currentUser: { id: string; email: string }) => ({
    params: { userId },
    locals: { user: currentUser as User },
    request: new Request(`http://localhost:3000/api/users/${userId}`, {
      method: 'GET',
    }),
  });

  // ============================================================================
  // Success Cases - Own Profile
  // ============================================================================

  it('should return own profile with email included', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('profile');
    expect(data.profile).toMatchObject({
      id: testUserId,
      name: TEST_USER_NAME,
      handle: TEST_USER_HANDLE,
      email: TEST_USER_EMAIL,
    });
    // Verify new fields exist
    expect(data.profile).toHaveProperty('role');
    expect(data.profile).toHaveProperty('avatar');
    expect(data.profile).toHaveProperty('bio');
  });

  it('should return createdAt date for own profile', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile).toHaveProperty('createdAt');
    expect(typeof data.profile.createdAt).toBe('string');
    // Verify it's a valid ISO date string
    const createdAt = new Date(data.profile.createdAt);
    expect(createdAt.toString()).not.toBe('Invalid Date');
  });

  it('should return follower and following counts for own profile', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile).toHaveProperty('followersCount');
    expect(data.profile).toHaveProperty('followingCount');
    expect(data.profile).toHaveProperty('postsCount');
    expect(typeof data.profile.followersCount).toBe('number');
    expect(typeof data.profile.followingCount).toBe('number');
    expect(typeof data.profile.postsCount).toBe('number');
    expect(data.profile.followersCount).toBe(0);
    expect(data.profile.followingCount).toBe(0);
    expect(data.profile.postsCount).toBe(0);
  });

  // ============================================================================
  // Success Cases - Other User's Profile
  // ============================================================================

  it('should return other user profile without email', async() => {
    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('profile');
    expect(data.profile).toMatchObject({
      id: otherUserId,
      name: OTHER_USER_NAME,
      handle: OTHER_USER_HANDLE,
    });
    // Email should NOT be included for other users
    expect(data.profile.email).toBeUndefined();
    // Verify new fields exist
    expect(data.profile).toHaveProperty('role');
    expect(data.profile).toHaveProperty('avatar');
    expect(data.profile).toHaveProperty('bio');
  });

  it('should return valid role field', async() => {
    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile).toHaveProperty('role');
    expect(['USER', 'MAINTAINER', 'ADMIN']).toContain(data.profile.role);
  });

  it('should return accurate follower count', async() => {
    // Make test user follow other user
    await db.follow.create({
      data: {
        followerId: testUserId,
        followingId: otherUserId,
      },
    });

    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile.followersCount).toBe(1);
    expect(data.profile.followingCount).toBe(0);
  });

  it('should return accurate following count', async() => {
    // Make other user follow test user
    await db.follow.create({
      data: {
        followerId: otherUserId,
        followingId: testUserId,
      },
    });

    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile.followersCount).toBe(0);
    expect(data.profile.followingCount).toBe(1);
  });

  // ============================================================================
  // Privacy and Security Tests
  // ============================================================================

  it('should NOT include passwordHash in response', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile).not.toHaveProperty('passwordHash');
  });

  it('should NOT include sensitive fields for other users', async() => {
    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    // Should not include sensitive information
    expect(data.profile).not.toHaveProperty('passwordHash');
    expect(data.profile).not.toHaveProperty('email');
  });

  it('should only include expected public fields for other users', async() => {
    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    const expectedKeys = [
      'id',
      'name',
      'handle',
      'role',
      'avatar',
      'bio',
      'createdAt',
      'followersCount',
      'followingCount',
      'postsCount',
    ];

    const actualKeys = Object.keys(data.profile).sort();
    expect(actualKeys).toEqual(expectedKeys.sort());
  });

  // ============================================================================
  // Error Cases
  // ============================================================================

  it('should return 404 for non-existent user', async() => {
    const nonExistentId = 'non-existent-user-id-12345';
    const event = createMockEvent(nonExistentId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    expect(response.status).toBe(HTTP_NOT_FOUND);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('User not found');
  });

  it('should return 400 for missing userId parameter', async() => {
    const event = {
      params: { userId: '' },
      locals: {
        user: {
          id: testUserId,
          email: TEST_USER_EMAIL,
        },
      },
      request: new Request('http://localhost:3000/api/users/', {
        method: 'GET',
      }),
    };

    const response = await GET(event as Parameters<typeof GET>[0]);
    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('User ID is required');
  });

  // ============================================================================
  // Response Structure Tests
  // ============================================================================

  it('should return profile wrapped in profile object', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data).toHaveProperty('profile');
    expect(typeof data.profile).toBe('object');
  });

  it('should return proper content-type header', async() => {
    const event = createMockEvent(testUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);

    const contentType = response.headers.get('content-type');
    expect(contentType).toContain('application/json');
  });

  it('should handle user with posts correctly', async() => {
    // Create a post for the other user
    await db.post.create({
      data: {
        userId: otherUserId,
        contentId: testContentId,
        actionType: 'READING',
      },
    });

    const event = createMockEvent(otherUserId, {
      id: testUserId,
      email: TEST_USER_EMAIL,
    });

    const response = await GET(event as Parameters<typeof GET>[0]);
    const data = await response.json();

    expect(data.profile.postsCount).toBe(1);
  });
});
