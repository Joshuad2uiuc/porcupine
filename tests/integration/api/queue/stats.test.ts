/**
 * Queue Stats API Integration Tests
 *
 * Tests the /api/queue/stats endpoint with real database interactions.
 * Validates queue statistics including items count, reading time estimation, and posts tracking.
 */

import type { User, ActionType } from '@prisma/client';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';

import { hashPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET } from '~/routes/api/queue/stats';

// Test constants
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;

describe('GET /api/queue/stats', () => {
  const createdUserIds: string[] = [];
  const createdContentIds: string[] = [];
  const createdQueueIds: string[] = [];
  const createdPostIds: number[] = [];
  const createdQueueItemIds: number[] = [];
  let testUser: User;

  // Setup before each test
  beforeEach(async() => {
    testUser = await db.user.create({
      data: {
        email: `test-user-${Date.now()}@example.com`,
        passwordHash: await hashPassword('testpassword123'),
        name: 'Test User',
        handle: `testuser${Date.now()}`,
      },
    });
    createdUserIds.push(testUser.id);
  });

  // Cleanup after each test
  afterEach(async() => {
    // Delete in correct order due to foreign key constraints
    await db.post.deleteMany({
      where: { id: { in: createdPostIds } },
    });

    await db.queueItem.deleteMany({
      where: { id: { in: createdQueueItemIds } },
    });

    await db.queue.deleteMany({
      where: { id: { in: createdQueueIds } },
    });

    await db.content.deleteMany({
      where: { id: { in: createdContentIds } },
    });

    await db.session.deleteMany({
      where: { userId: { in: createdUserIds } },
    });

    await db.user.deleteMany({
      where: { id: { in: createdUserIds } },
    });

    // Clear arrays
    createdUserIds.length = 0;
    createdContentIds.length = 0;
    createdQueueIds.length = 0;
    createdPostIds.length = 0;
    createdQueueItemIds.length = 0;
  });

  // Helper function to create a test user
  const createTestUser = async(suffix: string) => {
    const passwordHash = await hashPassword('testpassword123');
    const user = await db.user.create({
      data: {
        email: `queue-stats-${suffix}@example.com`,
        passwordHash,
        name: `Queue Stats ${suffix}`,
        handle: `queuestats${suffix}`,
      },
    });
    createdUserIds.push(user.id);
    return user;
  };

  // Helper function to create content
  const createTestContent = async(
    title: string,
    options: { readingTime?: number; pages?: number } = {}
  ) => {
    const content = await db.content.create({
      data: {
        title,
        type: 'ARTICLE',
        url: `https://queue-stats-test.example.com/${title.toLowerCase().replace(/\s+/g, '-')}`,
        readingTime: options.readingTime,
        pages: options.pages,
      },
    });
    createdContentIds.push(content.id);
    return content;
  };

  // Helper function to create a queue
  const createTestQueue = async(userId: string) => {
    const queue = await db.queue.create({
      data: {
        userId,
      },
    });
    createdQueueIds.push(queue.id);
    return queue;
  };

  // Helper function to add item to queue
  const addToQueue = async(queueId: string, contentId: string, position: number) => {
    const queueItem = await db.queueItem.create({
      data: {
        queueId,
        contentId,
        position: position.toString(),
      },
    });
    createdQueueItemIds.push(queueItem.id);
    return queueItem;
  };

  // Helper function to create a post
  const createTestPost = async(
    userId: string,
    contentId: string,
    actionType: ActionType
  ) => {
    const post = await db.post.create({
      data: {
        userId,
        contentId,
        actionType,
      },
    });
    createdPostIds.push(post.id);
    return post;
  };

  // ============================================================================
  // Validation Cases
  // ============================================================================

  it('should return 400 when userId is missing', async() => {
    const request = new Request('http://localhost:3000/api/queue/stats', {
      method: 'GET',
    });

    const response = await GET({ request, locals: { user: testUser } } as any);

    expect(response.status).toBe(HTTP_BAD_REQUEST);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('User ID is required');
  });

  it('should return 404 when user does not exist', async() => {
    const nonExistentUserId = 'non-existent-user-id-12345';
    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${nonExistentUserId}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);

    expect(response.status).toBe(HTTP_NOT_FOUND);

    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.error).toBe('User not found');
  });

  // ============================================================================
  // Success Cases
  // ============================================================================

  it('should return stats with correct structure', async() => {
    const user = await createTestUser('structure');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);

    expect(response.status).toBe(HTTP_OK);

    const data = await response.json();
    expect(data).toHaveProperty('itemsInQueue');
    expect(data).toHaveProperty('itemsRead');
    expect(data).toHaveProperty('estimatedReadingTime');
    expect(data).toHaveProperty('posts');
  });

  it('should return zeros for user with no queue activity', async() => {
    const user = await createTestUser('empty');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.itemsInQueue).toBe(0);
    expect(data.itemsRead).toBe(0);
    expect(data.estimatedReadingTime).toBe(0);
    expect(data.posts).toBe(0);
  });

  it('should correctly count items in queue', async() => {
    const user = await createTestUser('count');
    const queue = await createTestQueue(user.id);

    const content1 = await createTestContent('Content 1');
    const content2 = await createTestContent('Content 2');
    const content3 = await createTestContent('Content 3');

    await addToQueue(queue.id, content1.id, 1);
    await addToQueue(queue.id, content2.id, 2);
    await addToQueue(queue.id, content3.id, 3);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.itemsInQueue).toBe(3);
  });

  // SKIP: Test incompatible with single-queue-per-user model
  // Users can only have one queue now, so "items across multiple queues" for one user doesn't apply
  it.skip('should count items across multiple queues', async() => {
    const user = await createTestUser('multiple-queues');
    const queue1 = await createTestQueue(user.id);
    const queue2 = await createTestQueue(user.id);

    const content1 = await createTestContent('Multi Queue Content 1');
    const content2 = await createTestContent('Multi Queue Content 2');
    const content3 = await createTestContent('Multi Queue Content 3');

    await addToQueue(queue1.id, content1.id, 1);
    await addToQueue(queue1.id, content2.id, 2);
    await addToQueue(queue2.id, content3.id, 1);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.itemsInQueue).toBe(3);
  });

  it('should correctly count items read (READ posts)', async() => {
    const user = await createTestUser('read');
    const content1 = await createTestContent('Read Content 1');
    const content2 = await createTestContent('Read Content 2');
    const content3 = await createTestContent('Read Content 3');

    await createTestPost(user.id, content1.id, 'READ');
    await createTestPost(user.id, content2.id, 'READ');
    await createTestPost(user.id, content3.id, 'QUEUED'); // Not READ

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.itemsRead).toBe(2);
  });

  it('should correctly count total posts', async() => {
    const user = await createTestUser('posts');
    const content = await createTestContent('Posts Content');

    await createTestPost(user.id, content.id, 'READ');
    await createTestPost(user.id, content.id, 'QUEUED');
    await createTestPost(user.id, content.id, 'BOUGHT');
    await createTestPost(user.id, content.id, 'READING');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.posts).toBe(4);
    expect(data.itemsRead).toBe(1); // Only READ post
  });

  // ============================================================================
  // Reading Time Calculation Tests
  // ============================================================================

  it('should calculate reading time from readingTime field', async() => {
    const user = await createTestUser('reading-time');
    const queue = await createTestQueue(user.id);

    const content1 = await createTestContent('Timed Content 1', { readingTime: 15 });
    const content2 = await createTestContent('Timed Content 2', { readingTime: 30 });
    const content3 = await createTestContent('Timed Content 3', { readingTime: 45 });

    await addToQueue(queue.id, content1.id, 1);
    await addToQueue(queue.id, content2.id, 2);
    await addToQueue(queue.id, content3.id, 3);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.estimatedReadingTime).toBe(90); // 15 + 30 + 45
  });

  it('should calculate reading time from pages when readingTime is not available', async() => {
    const user = await createTestUser('pages');
    const queue = await createTestQueue(user.id);

    const content1 = await createTestContent('Paged Content 1', { pages: 10 });
    const content2 = await createTestContent('Paged Content 2', { pages: 25 });
    const content3 = await createTestContent('Paged Content 3', { pages: 15 });

    await addToQueue(queue.id, content1.id, 1);
    await addToQueue(queue.id, content2.id, 2);
    await addToQueue(queue.id, content3.id, 3);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    // 2 minutes per page: (10 * 2) + (25 * 2) + (15 * 2) = 20 + 50 + 30 = 100
    expect(data.estimatedReadingTime).toBe(100);
  });

  it('should use default 10 minutes when no readingTime or pages available', async() => {
    const user = await createTestUser('default');
    const queue = await createTestQueue(user.id);

    const content1 = await createTestContent('Default Content 1');
    const content2 = await createTestContent('Default Content 2');
    const content3 = await createTestContent('Default Content 3');

    await addToQueue(queue.id, content1.id, 1);
    await addToQueue(queue.id, content2.id, 2);
    await addToQueue(queue.id, content3.id, 3);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    // 10 minutes default per item: 10 + 10 + 10 = 30
    expect(data.estimatedReadingTime).toBe(30);
  });

  it('should calculate mixed reading times correctly', async() => {
    const user = await createTestUser('mixed');
    const queue = await createTestQueue(user.id);

    // Content with readingTime
    const content1 = await createTestContent('With Reading Time', { readingTime: 25 });
    // Content with pages only
    const content2 = await createTestContent('With Pages', { pages: 20 });
    // Content with neither (default)
    const content3 = await createTestContent('No Info');
    // Content with both (readingTime takes precedence)
    const content4 = await createTestContent('Both', { readingTime: 60, pages: 100 });

    await addToQueue(queue.id, content1.id, 1);
    await addToQueue(queue.id, content2.id, 2);
    await addToQueue(queue.id, content3.id, 3);
    await addToQueue(queue.id, content4.id, 4);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    // 25 (readingTime) + 40 (20 pages * 2) + 10 (default) + 60 (readingTime takes precedence) = 135
    expect(data.estimatedReadingTime).toBe(135);
  });

  it('should round estimated reading time', async() => {
    const user = await createTestUser('round');
    const queue = await createTestQueue(user.id);

    const content = await createTestContent('Round Content', { readingTime: 15 });

    await addToQueue(queue.id, content.id, 1);

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(Number.isInteger(data.estimatedReadingTime)).toBe(true);
  });

  // ============================================================================
  // Isolation Tests
  // ============================================================================

  it('should only count stats for the specified user', async() => {
    const user1 = await createTestUser('isolation1');
    const user2 = await createTestUser('isolation2');

    const queue1 = await createTestQueue(user1.id);
    const queue2 = await createTestQueue(user2.id);

    const content1 = await createTestContent('User 1 Content');
    const content2 = await createTestContent('User 2 Content');

    await addToQueue(queue1.id, content1.id, 1);
    await addToQueue(queue2.id, content2.id, 1);

    await createTestPost(user1.id, content1.id, 'READ');
    await createTestPost(user2.id, content2.id, 'READ');
    await createTestPost(user2.id, content2.id, 'QUEUED');

    // Check user1 stats
    const request1 = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user1.id}`,
      {
        method: 'GET',
      }
    );

    const response1 = await GET({ request: request1, locals: { user: testUser } } as any);
    const data1 = await response1.json();

    expect(data1.itemsInQueue).toBe(1);
    expect(data1.itemsRead).toBe(1);
    expect(data1.posts).toBe(1);

    // Check user2 stats
    const request2 = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user2.id}`,
      {
        method: 'GET',
      }
    );

    const response2 = await GET({ request: request2, locals: { user: testUser } } as any);
    const data2 = await response2.json();

    expect(data2.itemsInQueue).toBe(1);
    expect(data2.itemsRead).toBe(1);
    expect(data2.posts).toBe(2);
  });

  // ============================================================================
  // Response Type Tests
  // ============================================================================

  it('should return proper JSON content type', async() => {
    const user = await createTestUser('contenttype');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);

    expect(response.headers.get('Content-Type')).toBe('application/json');
  });

  it('should return all numeric values as numbers', async() => {
    const user = await createTestUser('numeric');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(typeof data.itemsInQueue).toBe('number');
    expect(typeof data.itemsRead).toBe('number');
    expect(typeof data.estimatedReadingTime).toBe('number');
    expect(typeof data.posts).toBe('number');
  });

  it('should return non-negative values', async() => {
    const user = await createTestUser('nonnegative');

    const request = new Request(
      `http://localhost:3000/api/queue/stats?userId=${user.id}`,
      {
        method: 'GET',
      }
    );

    const response = await GET({ request, locals: { user: testUser } } as any);
    const data = await response.json();

    expect(data.itemsInQueue).toBeGreaterThanOrEqual(0);
    expect(data.itemsRead).toBeGreaterThanOrEqual(0);
    expect(data.estimatedReadingTime).toBeGreaterThanOrEqual(0);
    expect(data.posts).toBeGreaterThanOrEqual(0);
  });
});
