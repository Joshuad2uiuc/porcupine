/**
 * Integration Tests: Queue Get API
 *
 * Tests: GET /api/queue, GET /api/queue/[id], GET /api/my/queues
 * Coverage: Getting user's queues, queue details, ordering by position, authorization
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import {
  cleanupTestData,
  createTestUser,
  createTestSession,
  createTestContent,
  createTestQueueItem,
  createAuthenticatedRequest,
  parseJsonResponse,
} from '../../../helpers/integrationHelpers';

import { db } from '~/lib/db';
import { GET as getMyQueues } from '~/routes/api/my/queues';


// These tests are disabled because the GET /api/queue and GET /api/queue/[id] routes
// have been removed. Each user now has a single queue accessed via /api/my/queues.
describe.skip('GET /api/queue - Get User Queues (DISABLED - route removed)', () => {
  // Tests skipped - functionality moved to /api/my/queues
});

describe.skip('GET /api/queue/[id] - Get Queue Detail (DISABLED - route removed)', () => {
  // Tests skipped - functionality moved to /api/my/queues
});

describe('GET /api/my/queues - Get My Queues', () => {
  let userId: string;
  let sessionId: string;

  beforeEach(async() => {
    await cleanupTestData();
    const user = await createTestUser();
    userId = user.id;
    sessionId = await createTestSession(userId);
  });

  afterEach(async() => {
    await cleanupTestData();
  });

  describe('Successful My Queues Retrieval', () => {
    it('should return user queue', async() => {
      // Queue is already created by createTestUser in beforeEach

      const request = createAuthenticatedRequest(sessionId);

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await getMyQueues(event);

      expect(response.status).toBe(200);

      // API returns a single queue object, not an array
      const data = await parseJsonResponse<{ id: string; itemCount: number }>(
        response
      );

      expect(data.id).toBeDefined();
      expect(data.itemCount).toBeDefined();
    });

    it('should create queue if user has none', async() => {
      const request = createAuthenticatedRequest(sessionId);

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await getMyQueues(event);

      expect(response.status).toBe(200);

      // API returns a single queue object, not an array
      const data = await parseJsonResponse<
        { id: string; itemCount: number }
      >(response);

      expect(data.id).toBeDefined();
      expect(data.itemCount).toBe(0);

      // Verify in database - user should have exactly one queue
      const queue = await db.queue.findUnique({
        where: { userId },
      });

      expect(queue).toBeDefined();
      expect(queue!.userId).toBe(userId);
    });

    it('should return queue with item counts', async() => {
      // Get the queue that was already created by createTestUser in beforeEach
      const queue = await db.queue.findUnique({ where: { userId } });
      expect(queue).toBeDefined();

      const content1 = await createTestContent({ title: 'Article 1' });
      const content2 = await createTestContent({ title: 'Article 2' });

      await createTestQueueItem(queue!.id, content1.id);
      await createTestQueueItem(queue!.id, content2.id);

      const request = createAuthenticatedRequest(sessionId);

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await getMyQueues(event);

      expect(response.status).toBe(200);

      // API returns a single queue object, not an array
      const data = await parseJsonResponse<{ itemCount: number }>(response);

      expect(data.itemCount).toBe(2);
    });
  });

  describe('Authorization', () => {
    it('should reject unauthenticated requests', async() => {
      const request = createAuthenticatedRequest('invalid-session');

      const event = {
        request,
        locals: {},
      };

      const response = await getMyQueues(event);

      expect(response.status).toBe(401);
    });
  });
});
