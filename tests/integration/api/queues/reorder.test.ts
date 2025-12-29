/**
 * Integration Tests: Queue Reorder API
 *
 * Tests: PATCH /api/queue/[id]/items
 * Coverage: Reordering queue items, moving up/down, position swapping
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
import { PATCH as reorderQueueItem } from '~/routes/api/queue/items';


describe('PATCH /api/queue/[id]/items - Reorder Queue Items', () => {
  let userId: string;
  let sessionId: string;
  let queueId: string;
  let content1Id: string;
  let content2Id: string;
  let content3Id: string;

  beforeEach(async() => {
    await cleanupTestData();
    const user = await createTestUser();
    userId = user.id;
    sessionId = await createTestSession(userId);

    const queue = await createTestQueue(userId);
    queueId = queue.id;

    // Create three content items
    const content1 = await createTestContent({ title: 'Article 1' });
    const content2 = await createTestContent({ title: 'Article 2' });
    const content3 = await createTestContent({ title: 'Article 3' });

    content1Id = content1.id;
    content2Id = content2.id;
    content3Id = content3.id;

    // Add them to queue in order: content1 (a0), content2 (a1), content3 (a2)
    await createTestQueueItem(queueId, content1Id, { position: 'a0' });
    await createTestQueueItem(queueId, content2Id, { position: 'a1' });
    await createTestQueueItem(queueId, content3Id, { position: 'a2' });
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Move Item Up', () => {
    it('should move middle item up one position', async() => {
      // Move content2 up (from position 1 to position 0)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content2Id,
          direction: 'up',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ success: boolean }>(response);
      expect(data.success).toBe(true);

      // Verify positions were swapped
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items).toHaveLength(3);
      expect(items[0]!.contentId).toBe(content2Id); // Now in first position
      expect(items[0]!.position).toBe('a0');
      expect(items[1]!.contentId).toBe(content1Id); // Moved down
      expect(items[1]!.position).toBe('a1');
      expect(items[2]!.contentId).toBe(content3Id); // Unchanged
      expect(items[2]!.position).toBe('a2');
    });

    it('should move last item up one position', async() => {
      // Move content3 up (from position 2 to position 1)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content3Id,
          direction: 'up',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(200);

      // Verify positions
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items[0]!.contentId).toBe(content1Id); // Unchanged
      expect(items[1]!.contentId).toBe(content3Id); // Moved up
      expect(items[2]!.contentId).toBe(content2Id); // Moved down
    });

    it('should reject moving first item up', async() => {
      // Try to move content1 up (already at top)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content1Id,
          direction: 'up',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(400);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('Cannot move item in that direction');
    });
  });

  describe('Move Item Down', () => {
    it('should move middle item down one position', async() => {
      // Move content2 down (from position 1 to position 2)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content2Id,
          direction: 'down',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(200);

      const data = await parseJsonResponse<{ success: boolean }>(response);
      expect(data.success).toBe(true);

      // Verify positions were swapped
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items[0]!.contentId).toBe(content1Id); // Unchanged
      expect(items[1]!.contentId).toBe(content3Id); // Moved up
      expect(items[2]!.contentId).toBe(content2Id); // Moved down
    });

    it('should move first item down one position', async() => {
      // Move content1 down (from position 0 to position 1)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content1Id,
          direction: 'down',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(200);

      // Verify positions
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items[0]!.contentId).toBe(content2Id); // Moved up
      expect(items[1]!.contentId).toBe(content1Id); // Moved down
      expect(items[2]!.contentId).toBe(content3Id); // Unchanged
    });

    it('should reject moving last item down', async() => {
      // Try to move content3 down (already at bottom)
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content3Id,
          direction: 'down',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(400);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('Cannot move item in that direction');
    });
  });

  describe('Multiple Sequential Moves', () => {
    it('should handle moving item to top through multiple moves', async() => {
      // Move content3 from position 2 to position 0 (two moves up)

      // First move up
      const request1 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content3Id, direction: 'up' },
        sessionId
      );

      const event1 = {
        params: { id: queueId },
        request: request1,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response1 = await reorderQueueItem(event1);
      expect(response1.status).toBe(200);

      // Second move up
      const request2 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content3Id, direction: 'up' },
        sessionId
      );

      const event2 = {
        params: { id: queueId },
        request: request2,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response2 = await reorderQueueItem(event2);
      expect(response2.status).toBe(200);

      // Verify final positions
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items[0]!.contentId).toBe(content3Id); // Now at top
    });

    it('should handle moving item to bottom through multiple moves', async() => {
      // Move content1 from position 0 to position 2 (two moves down)

      // First move down
      const request1 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content1Id, direction: 'down' },
        sessionId
      );

      const event1 = {
        params: { id: queueId },
        request: request1,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response1 = await reorderQueueItem(event1);
      expect(response1.status).toBe(200);

      // Second move down
      const request2 = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content1Id, direction: 'down' },
        sessionId
      );

      const event2 = {
        params: { id: queueId },
        request: request2,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response2 = await reorderQueueItem(event2);
      expect(response2.status).toBe(200);

      // Verify final positions
      const items = await db.queueItem.findMany({
        where: { queueId },
        orderBy: { position: 'asc' },
      });

      expect(items[2]!.contentId).toBe(content1Id); // Now at bottom
    });
  });

  describe('Validation Errors', () => {
    it('should reject invalid direction', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: content2Id,
          direction: 'sideways',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(400);
    });

    it('should reject missing contentId', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { direction: 'up' },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(400);
    });

    it('should reject missing direction', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content2Id },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(400);
    });

    it('should reject non-existent content in queue', async() => {
      const nonExistentContent = await createTestContent({ title: 'Not in queue' });

      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        {
          contentId: nonExistentContent.id,
          direction: 'up',
        },
        sessionId
      );

      const event = {
        params: { id: queueId },
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(404);
    });
  });

  describe('Authorization', () => {
    it('should reject unauthenticated requests', async() => {
      const request = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: content2Id, direction: 'up' }
      );

      const event = {
        params: { id: queueId },
        request,
        locals: {},
      };

      const response = await reorderQueueItem(event);

      expect(response.status).toBe(401);
    });
  });

  describe('Edge Cases', () => {
    it('should handle single item queue (cannot move)', async() => {
      // Clear existing queue items (user already has a queue from beforeEach)
      await db.queueItem.deleteMany({ where: { queueId } });

      // Add single item to existing queue
      const singleContent = await createTestContent({ title: 'Only Item' });
      await createTestQueueItem(queueId, singleContent.id);

      // Try to move up
      const requestUp = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: singleContent.id, direction: 'up' },
        sessionId
      );

      const eventUp = {
        params: { id: queueId },
        request: requestUp,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const responseUp = await reorderQueueItem(eventUp);
      expect(responseUp.status).toBe(400);

      // Try to move down
      const requestDown = createJsonRequest(
        `http://localhost:3000/api/queue/${queueId}/items`,
        'PATCH',
        { contentId: singleContent.id, direction: 'down' },
        sessionId
      );

      const eventDown = {
        params: { id: queueId },
        request: requestDown,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const responseDown = await reorderQueueItem(eventDown);
      expect(responseDown.status).toBe(400);
    });
  });
});
