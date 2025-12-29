/**
 * Posts API Integration Tests
 *
 * Tests the /api/posts endpoint with real database interactions.
 * Validates post creation with content status synchronization.
 *
 * Testing Level: Integration (API routes with database)
 * Duration: < 10 seconds
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { testDb as db } from '../../setup/testDb';
import { generateUniqueEmail, generateUniqueHandle, generateUniqueName } from '../../setup/testHelpers';

import { hashPassword } from '~/lib/auth';
import { POST } from '~/routes/api/posts';

// Test constants
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;
const HTTP_BAD_REQUEST = 400;

describe('Posts API Integration Tests', () => {
  let testUserId: string;
  let testContentId: string;

  // Setup: Create test user and content
  beforeEach(async() => {
    // Create test user
    const testUser = await db.user.create({
      data: {
        email: generateUniqueEmail('posts'),
        passwordHash: await hashPassword('pass'),
        name: generateUniqueName('Posts Test User'),
        handle: generateUniqueHandle('poststest'),
      },
    });
    testUserId = testUser.id;

    // Create test content
    const content = await db.content.create({
      data: {
        title: 'Test Article for Posts',
        type: 'ARTICLE',
        description: 'Test content for post creation',
        firstCatalogedBy: testUserId
      }
    });
    testContentId = content.id;
  });

  // Cleanup: Delete all test data
  afterEach(async() => {
    // Clean up in correct order
    await db.post.deleteMany({ where: { userId: testUserId } });
    await db.userContentStatus.deleteMany({ where: { userId: testUserId } });
    if (testContentId) {
      await db.content.delete({ where: { id: testContentId } });
    }
    await db.session.deleteMany({ where: { userId: testUserId } });
    await db.user.delete({ where: { id: testUserId } });
  });

  // ============================================================================
  // POST /api/posts - Success Cases
  // ============================================================================

  describe('POST /api/posts - Success Cases', () => {
    it('should create a READ post successfully', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.post).toBeDefined();
      expect(data.post.userId).toBe(testUserId);
      expect(data.post.contentId).toBe(testContentId);
      expect(data.post.actionType).toBe('READ');
      expect(data.post.id).toBeDefined();

      // Verify post was created in database
      const post = await db.post.findUnique({
        where: { id: data.post.id }
      });
      expect(post).toBeDefined();
      expect(post?.actionType).toBe('READ');
    });

    it('should create a QUEUED post successfully', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'QUEUED'
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.post.actionType).toBe('QUEUED');
    });

    it('should create a READING post successfully', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READING'
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.post.actionType).toBe('READING');
    });

    it('should create a BOUGHT post successfully', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'BOUGHT'
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_OK);

      const data = await response.json();
      expect(data.post.actionType).toBe('BOUGHT');
    });
  });

  // ============================================================================
  // POST /api/posts - Status Synchronization
  // ============================================================================

  describe('POST /api/posts - Status Synchronization', () => {
    it('should synchronize status when creating READ post', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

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

      const response = await POST(event as never);
      const data = await response.json();

      expect(data.statusSync).toBeDefined();

      // Verify status was synced in database
      const status = await db.userContentStatus.findFirst({
        where: {
          userId: testUserId,
          contentId: testContentId
        }
      });

      expect(status).toBeDefined();
      expect(status?.status).toBe('COMPLETED');
    });

    it('should synchronize status when creating READING post', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READING'
        })
      });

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

      const response = await POST(event as never);
      const data = await response.json();

      expect(data.statusSync).toBeDefined();

      const status = await db.userContentStatus.findFirst({
        where: {
          userId: testUserId,
          contentId: testContentId
        }
      });

      expect(status).toBeDefined();
      expect(status?.status).toBe('READING');
    });
  });

  // ============================================================================
  // POST /api/posts - Validation Failures
  // ============================================================================

  describe('POST /api/posts - Validation Failures', () => {
    it('should return 400 when content does not exist (UUID validation)', async() => {
      const nonExistentContentId = '00000000-0000-0000-0000-000000000000';

      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: nonExistentContentId,
          actionType: 'READ'
        })
      });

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

      const response = await POST(event as never);
      // The validation may reject the UUID format before checking if content exists
      expect([HTTP_BAD_REQUEST, HTTP_NOT_FOUND]).toContain(response.status);
    });

    it('should return 400 when contentId is missing', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType: 'READ'
          // Missing contentId
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      // Error message may vary based on validation implementation
      expect(data.error).toBeTruthy();
      expect(data.error).toContain('contentId');
    });

    it('should return 400 when actionType is missing', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId
          // Missing actionType
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);

      const data = await response.json();
      // Error message may vary based on validation implementation
      expect(data.error).toBeTruthy();
      expect(data.error).toContain('actionType');
    });

    it('should return 400 when actionType is invalid', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'INVALID_ACTION'
        })
      });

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

      const response = await POST(event as never);
      expect(response.status).toBe(HTTP_BAD_REQUEST);
    });
  });

  // ============================================================================
  // POST /api/posts - Duplicate Post Detection
  // ============================================================================

  describe('POST /api/posts - Duplicate Post Detection', () => {
    it('should prevent duplicate posts for same content and action type', async() => {
      // Create first post
      const request1 = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

      const event1 = {
        request: request1,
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

      const response1 = await POST(event1 as never);
      expect(response1.status).toBe(HTTP_OK);

      // Try to create duplicate post
      const request2 = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

      const event2 = {
        request: request2,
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

      const response2 = await POST(event2 as never);
      expect(response2.status).toBe(HTTP_CONFLICT);

      const data = await response2.json();
      expect(data.error).toContain('already have');
      expect(data.code).toBe('DUPLICATE_POST');
      expect(data.details).toBeDefined();
      expect(data.details.existingPostId).toBeDefined();
    });

    it('should allow different action types for same content', async() => {
      // Create READ post
      const request1 = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

      const event1 = {
        request: request1,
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

      await POST(event1 as never);

      // Create QUEUED post for same content (should succeed)
      const request2 = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'QUEUED'
        })
      });

      const event2 = {
        request: request2,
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

      const response2 = await POST(event2 as never);
      expect(response2.status).toBe(HTTP_OK);

      const data = await response2.json();
      expect(data.post.actionType).toBe('QUEUED');
    });
  });

  // ============================================================================
  // POST /api/posts - Database Integrity
  // ============================================================================

  describe('POST /api/posts - Database Integrity', () => {
    it('should create post with correct timestamps', async() => {
      const beforeCreate = Date.now();

      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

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

      const response = await POST(event as never);
      const data = await response.json();

      const afterCreate = Date.now();

      const post = await db.post.findUnique({
        where: { id: data.post.id }
      });

      expect(post).toBeDefined();
      expect(post?.createdAt).toBeDefined();
      expect(post?.updatedAt).toBeDefined();

      const createdTime = post!.createdAt.getTime();
      expect(createdTime).toBeGreaterThanOrEqual(beforeCreate);
      expect(createdTime).toBeLessThanOrEqual(afterCreate);
    });

    it('should maintain referential integrity with user and content', async() => {
      const request = new Request('http://localhost:3000/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId: testContentId,
          actionType: 'READ'
        })
      });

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

      const response = await POST(event as never);
      const data = await response.json();

      // Verify post can be fetched with user and content relations
      const post = await db.post.findUnique({
        where: { id: data.post.id },
        include: {
          user: true,
          content: true
        }
      });

      expect(post).toBeDefined();
      expect(post?.user).toBeDefined();
      expect(post?.user.id).toBe(testUserId);
      expect(post?.content).toBeDefined();
      expect(post?.content.id).toBe(testContentId);
    });
  });
});
