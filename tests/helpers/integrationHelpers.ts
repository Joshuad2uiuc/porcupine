/**
 * Integration Test Helpers
 *
 * Purpose: Provide utilities for integration testing API routes
 * Usage: Import and use in integration tests
 */

import type { User, Content, Queue, QueueItem } from '@prisma/client';

import { testDb as db } from '../setup/testDb';

/**
 * Clean up test data from database
 */
export const cleanupTestData = async() => {
  // Delete in order to respect foreign key constraints
  await db.queueItem.deleteMany({});
  await db.queue.deleteMany({});
  await db.libraryItem.deleteMany({});
  await db.listItem.deleteMany({});
  await db.list.deleteMany({});
  await db.post.deleteMany({});
  await db.userContentStatus.deleteMany({});
  await db.content.deleteMany({});
  await db.session.deleteMany({});
  await db.passwordResetToken.deleteMany({});
  await db.user.deleteMany({});
  await db.author.deleteMany({});
  await db.domain.deleteMany({});
};

/**
 * Create a test user in the database
 */
export const createTestUser = async(overrides?: Partial<User>): Promise<User> => {
  // Use Date.now() + random number to avoid collisions in parallel tests
  const uniqueId = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  const email = overrides?.email ?? `test-${uniqueId}@example.com`;
  const handle = overrides?.handle ?? `testuser${uniqueId}`;

  const user = await db.user.create({
    data: {
      email,
      name: overrides?.name ?? 'Test User',
      handle,
      passwordHash: overrides?.passwordHash ?? '$2a$10$test',
      role: overrides?.role ?? 'USER',
    },
  });

  // Create queue for test user
  await db.queue.create({
    data: {
      userId: user.id
    }
  });

  return user;
};

/**
 * Create a test session for a user
 */
export const createTestSession = async(userId: string): Promise<string> => {
  const session = await db.session.create({
    data: {
      userId,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24 hours from now
    },
  });

  return session.id;
};

/**
 * Create test content in the database
 */
export const createTestContent = async(overrides?: Partial<Content>): Promise<Content> => {
  return db.content.create({
    data: {
      title: overrides?.title ?? 'Test Article',
      type: overrides?.type ?? 'ARTICLE',
      url: overrides?.url ?? 'https://example.com/article',
      description: overrides?.description,
      coverImage: overrides?.coverImage,
      readingTime: overrides?.readingTime,
      pages: overrides?.pages,
      publishedDate: overrides?.publishedDate,
      authorId: overrides?.authorId,
      domainId: overrides?.domainId,
    },
  });
};

/**
 * Create test queue in the database
 * NOTE: This function is now deprecated since each user automatically gets one queue.
 * It returns the existing queue if one already exists for the user.
 * @deprecated Use db.queue.findUnique({ where: { userId } }) to get the auto-created queue
 */
export const createTestQueue = async(userId: string): Promise<Queue> => {
  // Check if queue already exists (created by createTestUser)
  const existingQueue = await db.queue.findUnique({
    where: { userId },
  });

  if (existingQueue) {
    return existingQueue;
  }

  // Create queue if it doesn't exist (shouldn't happen in normal flow)
  return db.queue.create({
    data: {
      userId,
    },
  });
};

/**
 * Create test queue item in the database
 */
export const createTestQueueItem = async(
  queueId: string,
  contentId: string,
  overrides?: Partial<QueueItem>
): Promise<QueueItem> => {
  return db.queueItem.create({
    data: {
      queueId,
      contentId,
      position: overrides?.position ?? 'a0',
    },
  });
};

/**
 * Create an authenticated request with session cookie
 */
export const createAuthenticatedRequest = (sessionId: string, options?: RequestInit): Request => {
  const headers = new Headers(options?.headers);
  headers.set('Cookie', `session=${sessionId}`);

  return new Request('http://localhost:3000', {
    ...options,
    headers,
  });
};

/**
 * Create a request with JSON body
 */
export const createJsonRequest = (
  url: string,
  method: string,
  body: unknown,
  sessionId?: string
): Request => {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  if (sessionId) {
    headers.set('Cookie', `session=${sessionId}`);
  }

  return new Request(url, {
    method,
    headers,
    body: JSON.stringify(body),
  });
};

/**
 * Parse response as JSON with proper error handling
 */
export const parseJsonResponse = async <T>(response: Response): Promise<T> => {
  const text = await response.text();

  if (!text) {
    throw new Error('Empty response body');
  }

  return JSON.parse(text) as T;
};

/**
 * Extract session cookie from response
 */
export const extractSessionCookie = (response: Response): string | null => {
  const setCookie = response.headers.get('Set-Cookie');
  if (!setCookie) {
    return null;
  }

  const match = setCookie.match(/session=([^;]+)/);
  return match?.[1] ?? null;
};

/**
 * Create multiple test queue items with sequential positions
 */
export const createMultipleQueueItems = async(
  queueId: string,
  contentIds: string[]
): Promise<QueueItem[]> => {
  const items: QueueItem[] = [];

  for (const [i, contentId] of contentIds.entries()) {
    if (!contentId) {continue;}
    const item = await createTestQueueItem(queueId, contentId, {
      position: `a${i}`,
    });
    items.push(item);
  }

  return items;
};

/**
 * Helper to verify queue item positions are correctly ordered
 */
export const verifyQueueItemOrder = async(
  queueId: string,
  expectedContentIds: string[]
): Promise<boolean> => {
  const items = await db.queueItem.findMany({
    where: { queueId },
    orderBy: { position: 'asc' },
  });

  if (items.length !== expectedContentIds.length) {
    return false;
  }

  return items.every((item, index) => item.contentId === expectedContentIds[index]);
};

/**
 * Get count of queue items
 */
export const getQueueItemCount = async(queueId: string): Promise<number> => {
  return db.queueItem.count({
    where: { queueId },
  });
};

/**
 * Create test library item in the database
 */
export const createTestLibraryItem = async(
  userId: string,
  contentId: string
): Promise<{ id: number; userId: string; contentId: string; addedAt: Date; updatedAt: Date }> => {
  return db.libraryItem.create({
    data: {
      userId,
      contentId,
    },
  });
};

/**
 * Create test user content status
 */
export const createTestUserContentStatus = async(
  userId: string,
  contentId: string,
  status: 'NONE' | 'READING' | 'PAUSED' | 'PARTIALLY_READ' | 'COMPLETED'
) => {
  return db.userContentStatus.create({
    data: {
      userId,
      contentId,
      status,
    },
  });
};

/**
 * Create test author in the database
 */
export const createTestAuthor = async(name: string) => {
  return db.author.create({
    data: {
      name,
    },
  });
};
