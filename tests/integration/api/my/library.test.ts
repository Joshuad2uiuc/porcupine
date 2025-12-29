
/**
 * My Library API Integration Tests - GET /api/my/library
 *
 * Tests the user's library endpoint that returns:
 * - Full library items with content details
 * - Library statistics (total, reading, completed, to-read counts)
 * - Reading status integration
 * - Authorization
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';

import {
  createTestUser,
  createTestContent,
  createTestLibraryItem,
  createTestUserContentStatus,
  createTestAuthor,
  parseJsonResponse,
} from '../../../helpers/integrationHelpers';
import { testDb, cleanupDatabase, disconnectTestDb } from '../../../setup/testDb';

import { GET } from '~/routes/api/my/library';

interface LibraryStats {
  totalItems: number;
  reading: number;
  completed: number;
  toRead: number;
}

interface LibraryItem {
  id: number;
  userId: string;
  contentId: string;
  addedAt: string;
  status: string;
  content: {
    id: string;
    title: string;
    type: string;
  };
}

interface MyLibraryResponse {
  items: LibraryItem[];
  stats: LibraryStats;
}

describe('GET /api/my/library', () => {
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
    it('should return 401 when user is not authenticated', async() => {
      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: {},
      };

      const response = await GET(event as never);

      expect(response.status).toBe(401);
      const data = await parseJsonResponse<{ error: string }>(response);
      expect(data.error).toBe('Unauthorized');
    });

    it('should return library for authenticated user', async() => {
      const user = await createTestUser();
      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);
      expect(data.items).toBeDefined();
      expect(data.stats).toBeDefined();
    });
  });

  // ============================================================================
  // Basic Retrieval Tests
  // ============================================================================

  describe('Basic Retrieval', () => {
    it('should return empty library and zero stats for new user', async() => {
      const user = await createTestUser();
      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items).toHaveLength(0);
      expect(data.stats.totalItems).toBe(0);
      expect(data.stats.reading).toBe(0);
      expect(data.stats.completed).toBe(0);
      expect(data.stats.toRead).toBe(0);
    });

    it('should return library items with full content details', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Test Author');
      const content = await createTestContent({
        title: 'Test Book',
        type: 'BOOK',
        authorId: author.id,
        description: 'A great book',
      });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Test Book');
      expect(data.items[0]!.content.type).toBe('book');
      expect(data.items[0]!.contentId).toBe(content.id);
      expect(data.items[0]!.userId).toBe(user.id);
    });

    it('should return items sorted by addedAt desc', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'First Added' });
      const content2 = await createTestContent({ title: 'Second Added' });
      const content3 = await createTestContent({ title: 'Third Added' });

      await createTestLibraryItem(user.id, content1.id);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestLibraryItem(user.id, content2.id);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestLibraryItem(user.id, content3.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items).toHaveLength(3);
      expect(data.items[0]!.content.title).toBe('Third Added');
      expect(data.items[1]!.content.title).toBe('Second Added');
      expect(data.items[2]!.content.title).toBe('First Added');
    });

    it('should only return items for the authenticated user', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });

      const content1 = await createTestContent({ title: 'User 1 Content' });
      const content2 = await createTestContent({ title: 'User 2 Content' });

      await createTestLibraryItem(user1.id, content1.id);
      await createTestLibraryItem(user2.id, content2.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user: user1 },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('User 1 Content');
    });
  });

  // ============================================================================
  // Reading Status Integration Tests
  // ============================================================================

  describe('Reading Status Integration', () => {
    it('should include reading status for items with status', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Book with Status' });
      await createTestLibraryItem(user.id, content.id);
      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items[0]!.status).toBe('READING');
    });

    it('should show NONE status for items without status', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Book without Status' });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items[0]!.status).toBe('NONE');
    });

    it('should handle multiple items with different statuses', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Reading Book' });
      const content2 = await createTestContent({ title: 'Completed Book' });
      const content3 = await createTestContent({ title: 'Not Started Book' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      const readingItem = data.items.find((item) => item.content.title === 'Reading Book');
      const completedItem = data.items.find((item) => item.content.title === 'Completed Book');
      const noneItem = data.items.find((item) => item.content.title === 'Not Started Book');

      expect(readingItem!.status).toBe('READING');
      expect(completedItem!.status).toBe('COMPLETED');
      expect(noneItem!.status).toBe('NONE');
    });
  });

  // ============================================================================
  // Statistics Tests
  // ============================================================================

  describe('Statistics', () => {
    it('should calculate correct total items count', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 5; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
      }

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.totalItems).toBe(5);
    });

    it('should calculate reading count correctly', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Reading 1' });
      const content2 = await createTestContent({ title: 'Reading 2' });
      const content3 = await createTestContent({ title: 'Not Reading' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.reading).toBe(2);
    });

    it('should calculate completed count correctly', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Completed 1' });
      const content2 = await createTestContent({ title: 'Completed 2' });
      const content3 = await createTestContent({ title: 'Completed 3' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      await createTestUserContentStatus(user.id, content1.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content3.id, 'COMPLETED');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.completed).toBe(3);
    });

    it('should calculate toRead count correctly', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'To Read 1' });
      const content2 = await createTestContent({ title: 'To Read 2' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      await createTestUserContentStatus(user.id, content1.id, 'NONE');
      await createTestUserContentStatus(user.id, content2.id, 'NONE');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.toRead).toBe(2);
    });

    it('should calculate all stats correctly with mixed statuses', async() => {
      const user = await createTestUser();

      const content1 = await createTestContent({ title: 'Reading 1' });
      const content2 = await createTestContent({ title: 'Reading 2' });
      const content3 = await createTestContent({ title: 'Completed 1' });
      const content4 = await createTestContent({ title: 'Completed 2' });
      const content5 = await createTestContent({ title: 'Completed 3' });
      const content6 = await createTestContent({ title: 'To Read 1' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);
      await createTestLibraryItem(user.id, content4.id);
      await createTestLibraryItem(user.id, content5.id);
      await createTestLibraryItem(user.id, content6.id);

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'READING');
      await createTestUserContentStatus(user.id, content3.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content4.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content5.id, 'COMPLETED');
      await createTestUserContentStatus(user.id, content6.id, 'NONE');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.totalItems).toBe(6);
      expect(data.stats.reading).toBe(2);
      expect(data.stats.completed).toBe(3);
      expect(data.stats.toRead).toBe(1);
    });

    it('should not count statuses from other users', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });

      const content1 = await createTestContent({ title: 'User1 Reading' });
      const content2 = await createTestContent({ title: 'User2 Reading' });

      await createTestLibraryItem(user1.id, content1.id);
      await createTestLibraryItem(user2.id, content2.id);

      await createTestUserContentStatus(user1.id, content1.id, 'READING');
      await createTestUserContentStatus(user2.id, content2.id, 'READING');

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user: user1 },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.stats.totalItems).toBe(1);
      expect(data.stats.reading).toBe(1);
    });
  });

  // ============================================================================
  // Content Details Tests
  // ============================================================================

  describe('Content Details', () => {
    it('should include author information', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Famous Author');
      const content = await createTestContent({
        title: 'Great Book',
        authorId: author.id,
      });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{ content: { author?: { name: string } } }>;
      }>(response);

      expect(data.items[0]!.content.author?.name).toBe('Famous Author');
    });

    it('should include domain information when available', async() => {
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
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{ content: { domain?: string } }>;
      }>(response);

      // Domain is now returned as a string (the name), not an object
      expect(data.items[0]!.content.domain).toBe('example.com');
    });

    it('should convert content type to lowercase', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Article', type: 'ARTICLE' });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<MyLibraryResponse>(response);

      expect(data.items[0]!.content.type).toBe('article');
    });

    it('should include all content metadata fields', async() => {
      const user = await createTestUser();
      const content = await createTestContent({
        title: 'Complete Book',
        description: 'A full description',
        url: 'https://example.com/book',
        coverImage: 'https://example.com/cover.jpg',
        pages: 350,
      });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/my/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{
          content: {
            title: string;
            description: string | null;
            url: string | null;
          };
        }>;
      }>(response);

      const item = data.items[0]!;
      expect(item.content.title).toBe('Complete Book');
      expect(item.content.description).toBe('A full description');
      expect(item.content.url).toBe('https://example.com/book');
    });
  });
});
