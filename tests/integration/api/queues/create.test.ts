/**
 * Integration Tests: Queue Creation API
 *
 * Tests: POST /api/queue
 * Coverage: Queue creation, validation, privacy settings, duplicate names
 *
 * NOTE: These tests are disabled because queue creation is no longer a user-facing feature.
 * Each user automatically gets a single queue at registration.
 */

import { describe } from 'vitest';

// Imports commented out since all tests are disabled
/*
import { it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupTestData,
  createTestUser,
  createTestSession,
  createJsonRequest,
  parseJsonResponse,
} from '../../../helpers/integrationHelpers';
import { db } from '~/lib/db';
*/

// Route no longer exists - users get a queue automatically at registration
// import { POST as createQueue } from '~/routes/api/queue/index';


describe.skip('POST /api/queue - Create Queue (DISABLED - functionality removed)', () => {
  // All test code has been commented out since the queue creation route no longer exists.
  // Users automatically get a queue at registration.

  /*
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
  */

  /*
  describe('Successful Queue Creation', () => {
    it('should create a queue with valid data', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'My Reading List',
          isPublic: false,
          isDefault: false,
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{
        id: string;
        name: string;
        isPublic: boolean;
        isDefault: boolean;
      }>(response);

      expect(data.id).toBeDefined();
      expect(data.name).toBe('My Reading List');
      expect(data.isPublic).toBe(false);
      expect(data.isDefault).toBe(false);

      // Verify in database
      const queue = await db.queue.findUnique({
        where: { id: data.id },
      });

      expect(queue).toBeDefined();
      expect(queue?.userId).toBe(userId);
      expect(queue?.name).toBe('My Reading List');
    });

    it('should create a public queue', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'Public Queue',
          isPublic: true,
          isDefault: false,
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{ isPublic: boolean }>(response);
      expect(data.isPublic).toBe(true);
    });

    it('should create a default queue', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'Default Queue',
          isPublic: false,
          isDefault: true,
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{ isDefault: boolean }>(response);
      expect(data.isDefault).toBe(true);
    });

    it('should create queue with minimal data (defaults to private, non-default)', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'Simple Queue',
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{
        isPublic: boolean;
        isDefault: boolean;
      }>(response);

      expect(data.isPublic).toBe(false);
      expect(data.isDefault).toBe(false);
    });

    it('should trim whitespace from queue name', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: '  Trimmed Queue  ',
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{ name: string }>(response);
      expect(data.name).toBe('Trimmed Queue');
    });
  });

  describe('Validation Errors', () => {
    it('should reject empty queue name', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: '',
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(400);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('Queue name is required');
    });

    it('should reject queue name that is too long', async() => {
      const longName = 'a'.repeat(101); // Max is 100

      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: longName,
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(400);

      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toContain('Queue name too long');
    });

    it('should reject missing name field', async() => {
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          isPublic: true,
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(400);
    });
  });

  describe('Duplicate Queue Names', () => {
    it('should reject duplicate queue names for same user', async() => {
      // Create first queue
      await db.queue.create({
        data: {
          userId,
          name: 'Duplicate Name',
          isPublic: false,
          isDefault: false,
        },
      });

      // Try to create second queue with same name
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'Duplicate Name',
        },
        sessionId
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: userId } }))! },
      };

      const response = await createQueue(event);

      // Prisma will throw a unique constraint error
      expect(response.status).toBe(500);
    });

    it('should allow same queue name for different users', async() => {
      // Create queue for first user
      await db.queue.create({
        data: {
          userId,
          name: 'Reading List',
          isPublic: false,
          isDefault: false,
        },
      });

      // Create second user
      const user2 = await createTestUser({ email: 'user2@example.com', handle: 'user2' });
      const sessionId2 = await createTestSession(user2.id);

      // Create queue with same name for second user
      const request = createJsonRequest(
        'http://localhost:3000/api/queue',
        'POST',
        {
          name: 'Reading List',
        },
        sessionId2
      );

      const event = {
        request,
        locals: { user: (await db.user.findUnique({ where: { id: user2.id } }))! },
      };

      const response = await createQueue(event);

      expect(response.status).toBe(201);

      const data = await parseJsonResponse<{ name: string }>(response);
      expect(data.name).toBe('Reading List');
    });
  });

  describe('Authentication', () => {
    it('should reject unauthenticated requests', async() => {
      const request = createJsonRequest('http://localhost:3000/api/queue', 'POST', {
        name: 'Test Queue',
      });

      const event = {
        request,
        locals: {},
      } as any;

      const response = await createQueue(event);

      expect(response.status).toBe(401);
    });
  });
  */
});
