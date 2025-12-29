/**
 * Feed API Integration Tests
 *
 * Tests the /api/feed endpoint with real database interactions.
 * Validates activity feed retrieval for following and explore feeds.
 *
 * Testing Level: Integration (API routes with database)
 * Duration: < 10 seconds
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { testDb as db } from '../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../setup/testHelpers';

import { hashPassword } from '~/lib/auth';
import { GET } from '~/routes/api/feed';

// Test constants
const HTTP_OK = 200;

describe('Feed API Integration Tests', () => {
  let testUserId: string;
  let followedUserId: string;
  let otherUserId: string;
  let testContentId: string;

  // Setup: Create test users and content
  beforeEach(async() => {
    // Create main test user
    const testUser = await db.user.create({
      data: {
        email: generateUniqueEmail('feedtest'),
        passwordHash: await hashPassword('pass'),
        name: generateUniqueName('Feed Test User'),
        handle: generateUniqueHandle('feedtest'),
      },
    });
    testUserId = testUser.id;

    // Create a user that test user follows
    const followedUser = await db.user.create({
      data: {
        email: generateUniqueEmail('followed'),
        passwordHash: await hashPassword('pass'),
        name: generateUniqueName('Followed User'),
        handle: generateUniqueHandle('followed'),
      },
    });
    followedUserId = followedUser.id;

    // Create another user (not followed)
    const otherUser = await db.user.create({
      data: {
        email: generateUniqueEmail('other'),
        passwordHash: await hashPassword('pass'),
        name: generateUniqueName('Other User'),
        handle: generateUniqueHandle('other'),
      },
    });
    otherUserId = otherUser.id;

    // Create follow relationship
    await db.follow.create({
      data: {
        followerId: testUserId,
        followingId: followedUserId
      }
    });

    // Create test content
    const content = await db.content.create({
      data: {
        title: 'Test Article for Feed',
        type: 'ARTICLE',
        firstCatalogedBy: testUserId
      }
    });
    testContentId = content.id;
  });

  // Cleanup: Delete all test data
  afterEach(async() => {
    // Clean up posts first
    await db.post.deleteMany({
      where: {
        userId: {
          in: [testUserId, followedUserId, otherUserId]
        }
      }
    });

    // Clean up follows
    await db.follow.deleteMany({
      where: {
        OR: [
          { followerId: { in: [testUserId, followedUserId, otherUserId] } },
          { followingId: { in: [testUserId, followedUserId, otherUserId] } }
        ]
      }
    });

    // Clean up content
    if (testContentId) {
      await db.content.delete({ where: { id: testContentId } });
    }

    // Clean up any remaining content from enrichment tests
    await db.content.deleteMany({
      where: {
        title: 'Enriched Article'
      }
    });

    // Clean up test authors and domains
    await db.author.deleteMany({
      where: {
        name: 'Test Author'
      }
    });
    await db.domain.deleteMany({
      where: {
        name: 'example.com'
      }
    });

    // Clean up users
    await db.session.deleteMany({
      where: {
        userId: { in: [testUserId, followedUserId, otherUserId] }
      }
    });
    await db.user.deleteMany({
      where: {
        id: { in: [testUserId, followedUserId, otherUserId] }
      }
    });
  });

  // ============================================================================
  // GET /api/feed - Following Feed
  // ============================================================================

  describe('GET /api/feed - Following Feed', () => {
    it('should return posts from followed users', async() => {
      // Create a post from followed user
      await db.post.create({
        data: {
          userId: followedUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=following');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.posts).toBeDefined();
      expect(Array.isArray(data.posts)).toBe(true);
      expect(data.posts.length).toBeGreaterThan(0);

      // Verify post includes content and user data
      const post = data.posts[0];
      expect(post.userId).toBe(followedUserId);
      expect(post.content).toBeDefined();
      expect(post.user).toBeDefined();
    });

    it('should include own posts in following feed', async() => {
      // Create a post from the test user
      await db.post.create({
        data: {
          userId: testUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=following');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.posts).toBeDefined();
      expect(data.posts.length).toBe(1);
      expect(data.posts[0].userId).toBe(testUserId);
    });

    it('should not include posts from non-followed users', async() => {
      // Create a post from non-followed user
      await db.post.create({
        data: {
          userId: otherUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=following');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      // Should not include the other user's post
      const hasOtherUserPost = data.posts.some((p: { userId: string }) => p.userId === otherUserId);
      expect(hasOtherUserPost).toBe(false);
    });

    it('should return posts in descending order by creation date', async() => {
      // Create multiple posts with different timestamps
      const post1 = await db.post.create({
        data: {
          userId: followedUserId,
          contentId: testContentId,
          actionType: 'READ',
          createdAt: new Date('2024-01-01')
        }
      });

      const post2 = await db.post.create({
        data: {
          userId: followedUserId,
          contentId: testContentId,
          actionType: 'QUEUED',
          createdAt: new Date('2024-01-03')
        }
      });

      const post3 = await db.post.create({
        data: {
          userId: testUserId,
          contentId: testContentId,
          actionType: 'READING',
          createdAt: new Date('2024-01-02')
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=following');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      const data = await response.json();

      expect(data.posts.length).toBe(3);
      // Newest first (post2, post3, post1)
      expect(data.posts[0].id).toBe(post2.id);
      expect(data.posts[1].id).toBe(post3.id);
      expect(data.posts[2].id).toBe(post1.id);
    });

    it('should return empty feed when not following anyone', async() => {
      // Remove the follow relationship
      await db.follow.deleteMany({
        where: {
          followerId: testUserId,
          followingId: followedUserId
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=following');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.posts).toBeDefined();
      expect(data.posts.length).toBe(0);
    });
  });

  // ============================================================================
  // GET /api/feed - Explore Feed
  // ============================================================================

  describe('GET /api/feed - Explore Feed', () => {
    it('should return all public posts for explore feed', async() => {
      // Create posts from multiple users
      await db.post.create({
        data: {
          userId: testUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      await db.post.create({
        data: {
          userId: followedUserId,
          contentId: testContentId,
          actionType: 'QUEUED'
        }
      });

      await db.post.create({
        data: {
          userId: otherUserId,
          contentId: testContentId,
          actionType: 'READING'
        }
      });

      const request = new Request('http://localhost:3000/api/feed?type=explore');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.posts).toBeDefined();
      expect(data.posts.length).toBe(3);
    });
  });

  // ============================================================================
  // GET /api/feed - Default Behavior
  // ============================================================================

  describe('GET /api/feed - Default Behavior', () => {
    it('should default to following feed when type parameter is missing', async() => {
      // Create posts
      await db.post.create({
        data: {
          userId: followedUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      await db.post.create({
        data: {
          userId: otherUserId,
          contentId: testContentId,
          actionType: 'READ'
        }
      });

      const request = new Request('http://localhost:3000/api/feed'); // No type param
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      const data = await response.json();

      // Should only include followed user's post, not other user's
      expect(data.posts.length).toBe(1);
      expect(data.posts[0].userId).toBe(followedUserId);
    });
  });

  // ============================================================================
  // GET /api/feed - Post Content Enrichment
  // ============================================================================

  describe('GET /api/feed - Post Content Enrichment', () => {
    it('should include full content details with author and domain', async() => {
      // Create author
      const author = await db.author.create({
        data: {
          name: 'Test Author'
        }
      });

      // Create domain
      const domain = await db.domain.create({
        data: {
          name: 'example.com',
          type: 'GENERAL',
          status: 'APPROVED'
        }
      });

      // Create content with author and domain
      const enrichedContent = await db.content.create({
        data: {
          title: 'Enriched Article',
          type: 'ARTICLE',
          authorId: author.id,
          domainId: domain.id,
          firstCatalogedBy: testUserId,
          description: 'A test article with full metadata'
        }
      });

      // Create post
      await db.post.create({
        data: {
          userId: testUserId,
          contentId: enrichedContent.id,
          actionType: 'READ'
        }
      });

      const request = new Request('http://localhost:3000/api/feed');
      const event = {
        request,
        locals: {
          user: {
            id: testUserId,
            email: 'test@example.com',
            name: 'Test User',
            handle: 'testuser',
            role: 'USER'
          }
        }
      };

      const response = await GET(event as never);
      const data = await response.json();

      expect(data.posts.length).toBe(1);
      const post = data.posts[0];

      // Verify content enrichment
      expect(post.content).toBeDefined();
      expect(post.content.title).toBe('Enriched Article');
      expect(post.content.description).toBe('A test article with full metadata');

      // Verify author enrichment
      expect(post.content.author).toBeDefined();
      expect(post.content.author.name).toBe('Test Author');

      // Verify domain enrichment
      expect(post.content.domain).toBeDefined();
      expect(post.content.domain.name).toBe('example.com');

      // Verify first catalog user enrichment
      expect(post.content.firstCatalogUser).toBeDefined();
    });
  });
});
