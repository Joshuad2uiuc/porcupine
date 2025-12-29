
/**
 * Content Status API Integration Tests
 *
 * Tests the content status endpoints:
 * - GET /api/my/content-status/[contentId] - Get user's status for specific content
 * - PUT /api/my/content-status/[contentId] - Create or update reading status
 * - DELETE /api/my/content-status/[contentId] - Delete reading status
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';

import {
  createTestUser,
  createTestContent,
  createTestUserContentStatus,
  createJsonRequest,
  parseJsonResponse,
} from '../../../helpers/integrationHelpers';
import { testDb, cleanupDatabase, disconnectTestDb } from '../../../setup/testDb';

import { GET, PUT, DELETE } from '~/routes/api/my/content-status/[contentId]';

describe('Content Status API', () => {
  beforeEach(async() => {
    await cleanupDatabase();
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  // ============================================================================
  // GET - Retrieve Content Status Tests
  // ============================================================================

  describe('GET /api/my/content-status/:contentId', () => {
    describe('Authorization', () => {
      it('should return 401 when user is not authenticated', async() => {
        const content = await createTestContent();
        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: {},
        };

        const response = await GET(event as never);

        expect(response.status).toBe(401);
        const data = await parseJsonResponse<{ error: string }>(response);
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Status Retrieval', () => {
      it('should return status NONE when no status exists', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await GET(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string; exists: boolean }>(response);
        expect(data.status).toBe('NONE');
        expect(data.exists).toBe(false);
      });

      it('should return existing READING status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();
        await createTestUserContentStatus(user.id, content.id, 'READING');

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await GET(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string; exists: boolean }>(response);
        expect(data.status).toBe('READING');
        expect(data.exists).toBe(true);
      });

      it('should return existing COMPLETED status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();
        await createTestUserContentStatus(user.id, content.id, 'COMPLETED');

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await GET(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string; exists: boolean }>(response);
        expect(data.status).toBe('COMPLETED');
        expect(data.exists).toBe(true);
      });

      it('should return timestamps when status exists', async() => {
        const user = await createTestUser();
        const content = await createTestContent();
        await createTestUserContentStatus(user.id, content.id, 'READING');

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await GET(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{
          status: string;
          exists: boolean;
          createdAt: string;
          updatedAt: string;
        }>(response);

        expect(data.exists).toBe(true);
        expect(data.createdAt).toBeDefined();
        expect(data.updatedAt).toBeDefined();
        expect(new Date(data.createdAt).toISOString()).toBe(data.createdAt);
        expect(new Date(data.updatedAt).toISOString()).toBe(data.updatedAt);
      });

      it('should only return status for the authenticated user', async() => {
        const user1 = await createTestUser({ email: 'user1@example.com' });
        const user2 = await createTestUser({ email: 'user2@example.com' });
        const content = await createTestContent();

        await createTestUserContentStatus(user1.id, content.id, 'READING');
        await createTestUserContentStatus(user2.id, content.id, 'COMPLETED');

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`);
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user: user1 },
        };

        const response = await GET(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string }>(response);
        expect(data.status).toBe('READING');
      });
    });
  });

  // ============================================================================
  // PUT - Create/Update Content Status Tests
  // ============================================================================

  describe('PUT /api/my/content-status/:contentId', () => {
    describe('Authorization', () => {
      it('should return 401 when user is not authenticated', async() => {
        const content = await createTestContent();
        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: {},
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(401);
        const data = await parseJsonResponse<{ error: string }>(response);
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Validation', () => {
      it('should reject invalid status value', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'INVALID_STATUS' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(400);
        const data = await parseJsonResponse<{ error: string }>(response);
        expect(data.error).toBe('Valid status is required');
      });

      it('should reject missing status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          {}
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(400);
        const data = await parseJsonResponse<{ error: string }>(response);
        expect(data.error).toBe('Valid status is required');
      });

      it('should accept valid NONE status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'NONE' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('NONE');
      });

      it('should accept valid READING status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('READING');
      });

      it('should accept valid PAUSED status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'PAUSED' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('PAUSED');
      });

      it('should accept valid PARTIALLY_READ status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'PARTIALLY_READ' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('PARTIALLY_READ');
      });

      it('should accept valid COMPLETED status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'COMPLETED' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('COMPLETED');
      });
    });

    describe('Create Status', () => {
      it('should create new status when none exists', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('READING');

        const dbStatus = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });

        expect(dbStatus).toBeDefined();
        expect(dbStatus!.status).toBe('READING');
      });

      it('should return timestamps when creating status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{
          success: boolean;
          status: string;
          createdAt: string;
          updatedAt: string;
        }>(response);

        expect(data.createdAt).toBeDefined();
        expect(data.updatedAt).toBeDefined();
        expect(new Date(data.createdAt).toISOString()).toBe(data.createdAt);
        expect(new Date(data.updatedAt).toISOString()).toBe(data.updatedAt);
      });
    });

    describe('Update Status', () => {
      it('should update existing status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        await createTestUserContentStatus(user.id, content.id, 'READING');

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'COMPLETED' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('COMPLETED');

        const dbStatus = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });

        expect(dbStatus!.status).toBe('COMPLETED');
      });

      it('should update status from READING to PAUSED', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        await createTestUserContentStatus(user.id, content.id, 'READING');

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'PAUSED' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string }>(response);
        expect(data.status).toBe('PAUSED');
      });

      it('should update status from PAUSED to READING', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        await createTestUserContentStatus(user.id, content.id, 'PAUSED');

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user },
        };

        const response = await PUT(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ status: string }>(response);
        expect(data.status).toBe('READING');
      });

      it('should handle multiple status changes', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        const statuses = ['READING', 'PAUSED', 'READING', 'COMPLETED'];

        for (const status of statuses) {
          const request = createJsonRequest(
            `http://localhost:3000/api/my/content-status/${content.id}`,
            'PUT',
            { status }
          );
          const event = {
            request,
            params: { contentId: content.id },
            locals: { user },
          };

          const response = await PUT(event as never);
          expect(response.status).toBe(200);

          const data = await parseJsonResponse<{ status: string }>(response);
          expect(data.status).toBe(status);
        }

        const dbStatus = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });

        expect(dbStatus!.status).toBe('COMPLETED');
      });
    });

    describe('User Isolation', () => {
      it('should not affect other users statuses', async() => {
        const user1 = await createTestUser({ email: 'user1@example.com' });
        const user2 = await createTestUser({ email: 'user2@example.com' });
        const content = await createTestContent();

        await createTestUserContentStatus(user2.id, content.id, 'COMPLETED');

        const request = createJsonRequest(
          `http://localhost:3000/api/my/content-status/${content.id}`,
          'PUT',
          { status: 'READING' }
        );
        const event = {
          request,
          params: { contentId: content.id },
          locals: { user: user1 },
        };

        const response = await PUT(event as never);
        expect(response.status).toBe(200);

        const user1Status = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user1.id,
              contentId: content.id,
            },
          },
        });

        const user2Status = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user2.id,
              contentId: content.id,
            },
          },
        });

        expect(user1Status!.status).toBe('READING');
        expect(user2Status!.status).toBe('COMPLETED');
      });
    });
  });

  // ============================================================================
  // DELETE - Remove Content Status Tests
  // ============================================================================

  describe('DELETE /api/my/content-status/:contentId', () => {
    describe('Authorization', () => {
      it('should return 401 when user is not authenticated', async() => {
        const content = await createTestContent();
        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`, {
          method: 'DELETE',
        });
        const event = {
          request,
          params: { contentId: content.id },
        };

        const response = await DELETE(event as never);

        expect(response.status).toBe(401);
        const data = await parseJsonResponse<{ error: string }>(response);
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Delete Status', () => {
      it('should delete existing status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        await createTestUserContentStatus(user.id, content.id, 'READING');

        const sessionId = await testDb.session.create({
          data: {
            userId: user.id,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        });

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`, {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId.id}`,
          },
        });
        const event = {
          request,
          params: { contentId: content.id },
        };

        const response = await DELETE(event as never);

        expect(response.status).toBe(200);
        const data = await parseJsonResponse<{ success: boolean; status: string }>(response);
        expect(data.success).toBe(true);
        expect(data.status).toBe('NONE');

        const dbStatus = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });

        expect(dbStatus).toBeNull();
      });

      it('should successfully delete COMPLETED status', async() => {
        const user = await createTestUser();
        const content = await createTestContent();

        await createTestUserContentStatus(user.id, content.id, 'COMPLETED');

        const sessionId = await testDb.session.create({
          data: {
            userId: user.id,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        });

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`, {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId.id}`,
          },
        });
        const event = {
          request,
          params: { contentId: content.id },
        };

        const response = await DELETE(event as never);

        expect(response.status).toBe(200);

        const dbStatus = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user.id,
              contentId: content.id,
            },
          },
        });

        expect(dbStatus).toBeNull();
      });

      it('should only delete status for authenticated user', async() => {
        const user1 = await createTestUser({ email: 'user1@example.com' });
        const user2 = await createTestUser({ email: 'user2@example.com' });
        const content = await createTestContent();

        await createTestUserContentStatus(user1.id, content.id, 'READING');
        await createTestUserContentStatus(user2.id, content.id, 'COMPLETED');

        const sessionId = await testDb.session.create({
          data: {
            userId: user1.id,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        });

        const request = new Request(`http://localhost:3000/api/my/content-status/${content.id}`, {
          method: 'DELETE',
          headers: {
            Cookie: `session=${sessionId.id}`,
          },
        });
        const event = {
          request,
          params: { contentId: content.id },
        };

        const response = await DELETE(event as never);
        expect(response.status).toBe(200);

        const user1Status = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user1.id,
              contentId: content.id,
            },
          },
        });

        const user2Status = await testDb.userContentStatus.findUnique({
          where: {
            userId_contentId: {
              userId: user2.id,
              contentId: content.id,
            },
          },
        });

        expect(user1Status).toBeNull();
        expect(user2Status).toBeDefined();
        expect(user2Status!.status).toBe('COMPLETED');
      });
    });
  });
});
