
/**
 * Content Status List API Integration Tests
 *
 * Tests the content status list endpoint:
 * - GET /api/my/content-status - Get all content statuses for user
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';

import {
  createTestUser,
  createTestContent,
  createTestUserContentStatus,
  createTestAuthor,
  parseJsonResponse,
} from '../../../helpers/integrationHelpers';
import { testDb, cleanupDatabase, disconnectTestDb } from '../../../setup/testDb';

import { GET } from '~/routes/api/my/content-status';

describe('GET /api/my/content-status', () => {
  beforeEach(async() => {
    await cleanupDatabase();
  });

  afterAll(async() => {
    await disconnectTestDb();
  });

  // ============================================================================
  // Authorization Tests
  // ============================================================================

  describe('Authorization', () => {
    it('should require authentication', async() => {
      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: {},
      };

      const response = await GET(event as never);

      expect(response.status).toBe(401);
    });

    it('should return statuses for authenticated user', async() => {
      const user = await createTestUser();
      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ statuses: unknown[]; total: number }>(response);
      expect(data.statuses).toBeDefined();
      expect(data.total).toBe(0);
    });
  });

  // ============================================================================
  // Basic Retrieval Tests
  // ============================================================================

  describe('Basic Retrieval', () => {
    it('should return empty list for user with no statuses', async() => {
      const user = await createTestUser();
      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ statuses: unknown[]; total: number }>(response);
      expect(data.statuses).toHaveLength(0);
      expect(data.total).toBe(0);
    });

    it('should return all content statuses for user', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Book 1' });
      const content2 = await createTestContent({ title: 'Book 2' });
      const content3 = await createTestContent({ title: 'Book 3' });

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content3.id, 'PAUSED');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ statuses: Array<{ status: string }>; total: number }>(response);
      expect(data.statuses).toHaveLength(3);
      expect(data.total).toBe(3);
    });

    it('should include content details with each status', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Test Author');
      const content = await createTestContent({
        title: 'Test Book',
        type: 'BOOK',
        authorId: author.id,
        description: 'A great book',
      });

      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{
          content: {
            title: string;
            type: string;
            author?: { name: string };
          };
        }>;
      }>(response);

      expect(data.statuses[0]!.content.title).toBe('Test Book');
      expect(data.statuses[0]!.content.type).toBe('BOOK');
      expect(data.statuses[0]!.content.author?.name).toBe('Test Author');
    });

    it('should sort by updatedAt desc by default', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'First' });
      const content2 = await createTestContent({ title: 'Second' });
      const content3 = await createTestContent({ title: 'Third' });

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestUserContentStatus(user.id, content2.id, 'READING');
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestUserContentStatus(user.id, content3.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ content: { title: string } }>;
      }>(response);

      expect(data.statuses[0]!.content.title).toBe('Third');
      expect(data.statuses[1]!.content.title).toBe('Second');
      expect(data.statuses[2]!.content.title).toBe('First');
    });

    it('should only return statuses for authenticated user', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });

      const content1 = await createTestContent({ title: 'User 1 Book' });
      const content2 = await createTestContent({ title: 'User 2 Book' });

      await createTestUserContentStatus(user1.id, content1.id, 'READING');
      await createTestUserContentStatus(user2.id, content2.id, 'COMPLETED');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user: user1 },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ content: { title: string } }>;
      }>(response);

      expect(data.statuses).toHaveLength(1);
      expect(data.statuses[0]!.content.title).toBe('User 1 Book');
    });
  });

  // ============================================================================
  // Filtering Tests
  // ============================================================================

  describe('Filtering', () => {
    it('should filter by READING status', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Reading Book' });
      const content2 = await createTestContent({ title: 'Completed Book' });
      const content3 = await createTestContent({ title: 'Paused Book' });

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content3.id, 'PAUSED');

      const request = new Request('http://localhost:3000/api/my/content-status?status=READING');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ status: string; content: { title: string } }>;
      }>(response);

      expect(data.statuses).toHaveLength(1);
      expect(data.statuses[0]!.status).toBe('READING');
      expect(data.statuses[0]!.content.title).toBe('Reading Book');
    });

    it('should filter by COMPLETED status', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Reading Book' });
      const content2 = await createTestContent({ title: 'Completed Book 1' });
      const content3 = await createTestContent({ title: 'Completed Book 2' });

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content3.id, 'COMPLETED');

      const request = new Request('http://localhost:3000/api/my/content-status?status=COMPLETED');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ status: string }>;
      }>(response);

      expect(data.statuses).toHaveLength(2);
      expect(data.statuses.every((s) => s.status === 'COMPLETED')).toBe(true);
    });

    it('should filter by PAUSED status', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Paused Book' });
      const content2 = await createTestContent({ title: 'Reading Book' });

      await createTestUserContentStatus(user.id, content1.id, 'PAUSED');
      await createTestUserContentStatus(user.id, content2.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status?status=PAUSED');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ status: string }>;
      }>(response);

      expect(data.statuses).toHaveLength(1);
      expect(data.statuses[0]!.status).toBe('PAUSED');
    });

    it('should filter by NONE status', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'None Book' });
      const content2 = await createTestContent({ title: 'Reading Book' });

      await createTestUserContentStatus(user.id, content1.id, 'NONE');
      await createTestUserContentStatus(user.id, content2.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status?status=NONE');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ status: string }>;
      }>(response);

      expect(data.statuses).toHaveLength(1);
      expect(data.statuses[0]!.status).toBe('NONE');
    });

    it('should ignore invalid status filters', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status?status=INVALID');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: unknown[];
      }>(response);

      expect(data.statuses).toHaveLength(1);
    });
  });

  // ============================================================================
  // Pagination Tests
  // ============================================================================

  describe('Pagination', () => {
    it('should apply default limit of 50', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 60; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestUserContentStatus(user.id, content.id, 'READING');
      }

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: unknown[];
      }>(response);

      expect(data.statuses).toHaveLength(50);
    });

    it('should respect custom limit', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 30; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestUserContentStatus(user.id, content.id, 'READING');
      }

      const request = new Request('http://localhost:3000/api/my/content-status?limit=10');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: unknown[];
      }>(response);

      expect(data.statuses).toHaveLength(10);
    });

    it('should apply offset correctly', async() => {
      const user = await createTestUser();

      for (let i = 1; i <= 25; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestUserContentStatus(user.id, content.id, 'READING');
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      const request = new Request('http://localhost:3000/api/my/content-status?offset=10&limit=5');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: unknown[];
      }>(response);

      expect(data.statuses).toHaveLength(5);
    });

    it('should combine limit and offset', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 100; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestUserContentStatus(user.id, content.id, 'READING');
      }

      const request = new Request('http://localhost:3000/api/my/content-status?limit=20&offset=40');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: unknown[];
      }>(response);

      expect(data.statuses).toHaveLength(20);
    });
  });

  // ============================================================================
  // Content Relations Tests
  // ============================================================================

  describe('Content Relations', () => {
    it('should include author information', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Famous Author');
      const content = await createTestContent({
        title: 'Great Book',
        authorId: author.id,
      });

      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ content: { author: { name: string } } }>;
      }>(response);

      expect(data.statuses[0]!.content.author.name).toBe('Famous Author');
    });

    it('should include domain information', async() => {
      const user = await createTestUser();
      const domain = await testDb.domain.create({
        data: {
          name: 'example.com',
          type: 'GENERAL',
          status: 'APPROVED',
        },
      });
      const content = await createTestContent({
        title: 'Article',
        domainId: domain.id,
      });

      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ content: { domain: { name: string } } }>;
      }>(response);

      expect(data.statuses[0]!.content.domain.name).toBe('example.com');
    });

    it('should handle content without author or domain', async() => {
      const user = await createTestUser();
      const content = await createTestContent({
        title: 'Standalone Article',
        authorId: null,
        domainId: null,
      });

      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/content-status');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        statuses: Array<{ content: { author: null; domain: null } }>;
      }>(response);

      expect(data.statuses[0]!.content.author).toBeNull();
      expect(data.statuses[0]!.content.domain).toBeNull();
    });
  });
});
