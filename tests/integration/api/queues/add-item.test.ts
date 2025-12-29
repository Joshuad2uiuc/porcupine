/**
 * Integration Tests: Queue Add Item API
 *
 * Tests: POST /api/queue/[id]/items
 * Coverage: Adding content to queue, position assignment, duplicate prevention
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
} from '../../../helpers/integrationHelpers';

import { db } from '~/lib/db';
import { POST as addToQueue } from '~/routes/api/queue/items';


describe('POST /api/queue/[id]/items - Add Item to Queue', () => {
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
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Successful Item Addition', () => {
    it('should add content to queue with auto-generated position', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        {
          contentId,
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{
        id: number;
        queueId: string;
        contentId: string;
        position: string;
      }>(response);

      expect(data.queueId).toBe(queueId);
      expect(data.contentId).toBe(contentId);
      expect(data.position).toBe('a1');

      // Verify in database
      const queueItem = await db.queueItem.findUnique({
        where: {
          queueId_contentId: {
            queueId,
            contentId,
          },
        },
      });

      expect(queueItem).toBeDefined();
      expect(queueItem?.position).toBe('a1');
    });

    it('should add content with custom position', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        {
          contentId,
          position: 'custom123',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ position: string }>(response);
      expect(data.position).toBe('custom123');
    });

    it('should auto-increment position for multiple items', async() => {
      // Add first item
      const content1 = await createTestContent({ title: 'Article 1' });
      const request1 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId: content1.id },
        sessionId
      );

      const event1 = {
        params: { id: queueId },
        request: request1,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response1 = await addToQueue(event1);
      expect(response1.status).toBe(200);

      const data1 = await parseJsonResponse<{ position: string }>(response1);
      expect(data1.position).toBe('a1');

      // Add second item
      const content2 = await createTestContent({ title: 'Article 2' });
      const request2 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId: content2.id },
        sessionId
      );

      const event2 = {
        params: { id: queueId },
        request: request2,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response2 = await addToQueue(event2);
      expect(response2.status).toBe(200);

      const data2 = await parseJsonResponse<{ position: string }>(response2);
      expect(data2.position).toBe('a2');

      // Add third item
      const content3 = await createTestContent({ title: 'Article 3' });
      const request3 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId: content3.id },
        sessionId
      );

      const event3 = {
        params: { id: queueId },
        request: request3,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response3 = await addToQueue(event3);
      expect(response3.status).toBe(200);

      const data3 = await parseJsonResponse<{ position: string }>(response3);
      expect(data3.position).toBe('a3');
    });

    it('should add item to empty queue with position a1', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ position: string }>(response);
      expect(data.position).toBe('a1');
    });

    it('should add item after existing items with correct position', async() => {
      // Add some existing items
      const content1 = await createTestContent({ title: 'Article 1' });
      const content2 = await createTestContent({ title: 'Article 2' });

      await createTestQueueItem(queueId, content1.id, { position: 'a5' });
      await createTestQueueItem(queueId, content2.id, { position: 'a10' });

      // Add new item
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ position: string }>(response);
      expect(data.position).toBe('a11'); // After a10
    });
  });

  describe('Duplicate Prevention', () => {
    it('should reject adding same content twice to same queue', async() => {
      // Add item first time
      await createTestQueueItem(queueId, contentId);

      // Try to add again
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(409);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('already in queue');
    });

    it('should allow adding same content to different users\' queues', async() => {
      // Add to first user's queue
      await createTestQueueItem(queueId, contentId);

      // Create second user with their own queue
      const user2 = await createTestUser({ email: 'user2@test.com' });
      const user2SessionId = await createTestSession(user2.id);
      const queue2 = await createTestQueue(user2.id);

      // Add same content to second user's queue
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queue2.id}/items`,
        'POST',
        { contentId },
        user2SessionId
      );

      const event = {
        params: { id: queue2.id },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: user2.id } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ queueId: string }>(response);
      expect(data.queueId).toBe(queue2.id);
    });
  });

  describe('Validation Errors', () => {
    it('should reject invalid content ID format', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId: 'invalid-id' },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(400);
    });

    it('should reject missing contentId', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        {},
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(400);
    });
  });

  describe('Authorization', () => {
    it('should reject adding to non-existent queue', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue/nonexistent123/items',
        'POST',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: 'nonexistent123' },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(404);
    });

    it('should reject adding to another user\'s queue', async() => {
      // Create another user and their queue
      const user2 = await createTestUser({ email: 'user2@example.com', handle: 'user2' });
      const queue2 = await createTestQueue(user2.id);

      // Try to add to user2's queue as user1
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queue2.id}/items`,
        'POST',
        { contentId },
        sessionId
      );

      const event = {
        params: { id: queue2.id },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(403);
    });

    it('should reject unauthenticated requests', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'POST',
        { contentId }
      );

      const event = {
        params: { id: queueId },
        request,
        locals: {},
      };

      const response = await addToQueue(event);

      expect(response.status).toBe(401);
    });
  });
});
