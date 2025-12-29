/**
 * Integration Tests: Queue Delete API
 *
 * Tests: DELETE /api/queue/[id]/items, DELETE /api/queue/[id]/items/[contentId]
 * Coverage: Removing items from queue, cascade behavior, authorization
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import {
  cleanupTestData,
  createTestUser,
  createTestSession,
  createTestContent,
  createTestQueue,
  createTestQueueItem,
  createJsonRequest,
  parseJsonResponse,
  getQueueItemCount,
} from '../../../helpers/integrationHelpers';

import { db } from '~/lib/db';
import { DELETE as removeFromQueue } from '~/routes/api/queue/items';
import { DELETE as removeFromQueueByUrl } from '~/routes/api/queue/items/[contentId]';


describe('DELETE /api/queue/[id]/items - Remove Item from Queue (Body)', () => {
  let userId: string;
  let sessionId: string;
  let queueId: string;
  let contentId: string;

  beforeEach(async() => {
    await cleanupTestData();
    const user = await createTestUser();
    userId = user.id;
    sessionId = await createTestSession(userId);

    const queue = await createTestQueue(userId);
    queueId = queue.id;

    const content = await createTestContent({ title: 'Test Article' });
    contentId = content.id;

    // Add item to queue
    await createTestQueueItem(queueId, contentId);
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Successful Item Removal', () => {
    it('should remove item from queue', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ success: boolean }>(response);
      expect(data.success).toBe(true);

      // Verify item was removed from database
      const queueItem = await db.queueItem.findUnique({
        where: {
          queueId_contentId: {
            queueId,
            contentId,
          },
        },
      });

      expect(queueItem).toBeNull();
    });

    it('should remove specific item and leave others intact', async() => {
      // Add more items
      const content2 = await createTestContent({ title: 'Article 2' });
      const content3 = await createTestContent({ title: 'Article 3' });

      await createTestQueueItem(queueId, content2.id);
      await createTestQueueItem(queueId, content3.id);

      // Remove middle item
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId: content2.id },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(200);

      // Verify correct item was removed
      const count = await getQueueItemCount(queueId);
      expect(count).toBe(2);

      const items = await db.queueItem.findMany({
        where: { queueId },
      });

      expect(items.map((i) => i.contentId)).toContain(contentId);
      expect(items.map((i) => i.contentId)).toContain(content3.id);
      expect(items.map((i) => i.contentId)).not.toContain(content2.id);
    });

    it('should successfully remove last item from queue', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(200);

      const count = await getQueueItemCount(queueId);
      expect(count).toBe(0);
    });
  });

  describe('Validation Errors', () => {
    it('should return 404 for non-existent item', async() => {
      const nonExistentContent = await createTestContent({ title: 'Not in queue' });

      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId: nonExistentContent.id },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(404);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('not found in queue');
    });

    it('should reject missing contentId', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        {},
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(400);
    });

    it('should reject invalid contentId format', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId: 'invalid-id' },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(400);
    });
  });

  describe('Authorization', () => {
    it('should reject unauthenticated requests', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'DELETE',
        { contentId }
      );

      const event = {
        params: { id: queueId },
        request,
        locals: {},
      };

      const response = await removeFromQueue(event);

      expect(response.status).toBe(401);
    });
  });
});

describe('DELETE /api/queue/[id]/items/[contentId] - Remove Item by URL', () => {
  let userId: string;
  let sessionId: string;
  let queueId: string;
  let contentId: string;

  beforeEach(async() => {
    await cleanupTestData();
    const user = await createTestUser();
    userId = user.id;
    sessionId = await createTestSession(userId);

    const queue = await createTestQueue(userId);
    queueId = queue.id;

    const content = await createTestContent({ title: 'Test Article' });
    contentId = content.id;

    // Add item to queue
    await createTestQueueItem(queueId, contentId);
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Successful Item Removal', () => {
    it('should remove item from queue using URL params', async() => {
      const request = new Request(
        `http://localhost:3000/api/queue/${queueId}/items/${contentId}`,
        {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId}`,
          },
        }
      );

      const event = {
        params: { id: queueId, contentId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueueByUrl(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ success: boolean }>(response);
      expect(data.success).toBe(true);

      // Verify item was removed
      const queueItem = await db.queueItem.findUnique({
        where: {
          queueId_contentId: {
            queueId,
            contentId,
          },
        },
      });

      expect(queueItem).toBeNull();
    });
  });

  describe('Validation Errors', () => {
    it('should return 404 for non-existent item', async() => {
      const nonExistentContent = await createTestContent({ title: 'Not in queue' });

      const request = new Request(
        `http://localhost:3000/api/queue/${queueId}/items/${nonExistentContent.id}`,
        {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId}`,
          },
        }
      );

      const event = {
        params: { id: queueId, contentId: nonExistentContent.id },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueueByUrl(event);

      expect(response.status).toBe(404);
    });
  });

  describe('Authorization', () => {
    it('should reject removing from another user\'s queue', async() => {
      // Create another user and their queue
      const user2 = await createTestUser({ email: 'user2@example.com', handle: 'user2' });
      const queue2 = await createTestQueue(user2.id);
      const content2 = await createTestContent({ title: 'Article 2' });

      await createTestQueueItem(queue2.id, content2.id);

      // Try to remove from user2's queue as user1
      const request = new Request(
        `http://localhost:3000/api/queue/${queue2.id}/items/${content2.id}`,
        {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId}`,
          },
        }
      );

      const event = {
        params: { id: queue2.id, contentId: content2.id },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueueByUrl(event);

      expect(response.status).toBe(403);
    });

    it('should reject removing from non-existent queue', async() => {
      const request = new Request(
        `http://localhost:3000/api/queue/nonexistent123/items/${contentId}`,
        {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId}`,
          },
        }
      );

      const event = {
        params: { id: 'nonexistent123', contentId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await removeFromQueueByUrl(event);

      expect(response.status).toBe(404);
    });

    it('should reject unauthenticated requests', async() => {
      const request = new Request(
        `http://localhost:3000/api/queue/${queueId}/items/${contentId}`,
        {
          method: 'DELETE',
        }
      );

      const event = {
        params: { id: queueId, contentId },
        request,
        locals: {},
      };

      const response = await removeFromQueueByUrl(event);

      expect(response.status).toBe(401);
    });
  });
});

describe('Cascade Deletion Behavior', () => {
  let userId: string;
  let queueId: string;
  let contentId: string;

  beforeEach(async() => {
    await cleanupTestData();
    const user = await createTestUser();
    userId = user.id;

    const queue = await createTestQueue(userId);
    queueId = queue.id;

    const content = await createTestContent({ title: 'Test Article' });
    contentId = content.id;

    await createTestQueueItem(queueId, contentId);
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Content Deletion Cascade', () => {
    it('should remove queue items when content is deleted', async() => {
      // Verify item exists
      const beforeCount = await getQueueItemCount(queueId);
      expect(beforeCount).toBe(1);

      // Delete content (should cascade to queue items)
      await db.content.delete({
        where: { id: contentId },
      });

      // Verify queue item was cascade deleted
      const afterCount = await getQueueItemCount(queueId);
      expect(afterCount).toBe(0);
    });

    it('should remove all queue items when content with multiple queue associations is deleted', async() => {
      // Create additional users (each user has their own queue)
      const user2 = await createTestUser({ email: 'user2@test.com' });
      const queue2 = await createTestQueue(user2.id);

      const user3 = await createTestUser({ email: 'user3@test.com' });
      const queue3 = await createTestQueue(user3.id);

      // Add same content to all three users' queues
      await createTestQueueItem(queue2.id, contentId);
      await createTestQueueItem(queue3.id, contentId);

      // Verify content is in all three queues
      expect(await getQueueItemCount(queueId)).toBe(1);
      expect(await getQueueItemCount(queue2.id)).toBe(1);
      expect(await getQueueItemCount(queue3.id)).toBe(1);

      // Delete content
      await db.content.delete({
        where: { id: contentId },
      });

      // Verify all queue items were removed across all users
      expect(await getQueueItemCount(queueId)).toBe(0);
      expect(await getQueueItemCount(queue2.id)).toBe(0);
      expect(await getQueueItemCount(queue3.id)).toBe(0);
    });
  });

  describe('Queue Deletion Cascade', () => {
    it('should remove all queue items when queue is deleted', async() => {
      // Add multiple items to queue
      const content2 = await createTestContent({ title: 'Article 2' });
      const content3 = await createTestContent({ title: 'Article 3' });

      await createTestQueueItem(queueId, content2.id);
      await createTestQueueItem(queueId, content3.id);

      // Verify items exist
      const beforeCount = await getQueueItemCount(queueId);
      expect(beforeCount).toBe(3);

      // Delete queue (should cascade to items)
      await db.queue.delete({
        where: { id: queueId },
      });

      // Verify queue items were cascade deleted
      const allQueueItems = await db.queueItem.findMany({
        where: { queueId },
      });

      expect(allQueueItems).toHaveLength(0);

      // Verify content still exists (not cascade deleted)
      const content1Exists = await db.content.findUnique({
        where: { id: contentId },
      });
      expect(content1Exists).not.toBeNull();
    });
  });

  describe('User Deletion Cascade', () => {
    it('should remove queues and queue items when user is deleted', async() => {
      // Verify queue and items exist
      const queue = await db.queue.findUnique({ where: { id: queueId } });
      expect(queue).not.toBeNull();

      const beforeCount = await getQueueItemCount(queueId);
      expect(beforeCount).toBe(1);

      // Delete user (should cascade to queues and queue items)
      await db.user.delete({
        where: { id: userId },
      });

      // Verify queue was cascade deleted
      const afterQueue = await db.queue.findUnique({ where: { id: queueId } });
      expect(afterQueue).toBeNull();

      // Verify queue items were cascade deleted
      const afterItems = await db.queueItem.findMany({
        where: { queueId },
      });
      expect(afterItems).toHaveLength(0);
    });
  });
});
