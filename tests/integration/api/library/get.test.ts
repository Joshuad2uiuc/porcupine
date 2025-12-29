
/**
 * Library API Integration Tests - GET /api/library
 *
 * Tests the main library route that returns a user's library items with:
 * - Filtering (by status, type, author, search, publishedYear)
 * - Sorting (by addedAt, title, publishedDate, author)
 * - Pagination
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
import { cleanupDatabase, disconnectTestDb } from '../../../setup/testDb';

import { GET } from '~/routes/api/library';

describe('GET /api/library', () => {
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
      const request = new Request('http://localhost:3000/api/library');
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
      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: unknown[] }>(response);
      expect(data.items).toEqual([]);
    });
  });

  // ============================================================================
  // Basic Retrieval Tests
  // ============================================================================

  describe('Basic Retrieval', () => {
    it('should return empty library for user with no items', async() => {
      const user = await createTestUser();
      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: unknown[]; pagination: { total: number } }>(response);
      expect(data.items).toHaveLength(0);
      expect(data.pagination.total).toBe(0);
    });

    it('should return library items with full content details', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Test Author');
      const content = await createTestContent({
        title: 'Test Book',
        type: 'BOOK',
        authorId: author.id,
        pages: 300,
      });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string; author: { name: string } } }> }>(
        response
      );

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Test Book');
      expect(data.items[0]!.content.author?.name).toBe('Test Author');
    });

    it('should return multiple library items sorted by addedAt desc by default', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'First Article' });
      const content2 = await createTestContent({ title: 'Second Article' });
      const content3 = await createTestContent({ title: 'Third Article' });

      await createTestLibraryItem(user.id, content1.id);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestLibraryItem(user.id, content2.id);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await createTestLibraryItem(user.id, content3.id);

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(3);
      expect(data.items[0]!.content.title).toBe('Third Article');
      expect(data.items[1]!.content.title).toBe('Second Article');
      expect(data.items[2]!.content.title).toBe('First Article');
    });

    it('should only return items for the authenticated user', async() => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });

      const content1 = await createTestContent({ title: 'User 1 Content' });
      const content2 = await createTestContent({ title: 'User 2 Content' });

      await createTestLibraryItem(user1.id, content1.id);
      await createTestLibraryItem(user2.id, content2.id);

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user: user1 },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('User 1 Content');
    });
  });

  // ============================================================================
  // Filtering Tests
  // ============================================================================

  describe('Filtering', () => {
    it('should filter by content type', async() => {
      const user = await createTestUser();
      const book = await createTestContent({ title: 'Test Book', type: 'BOOK' });
      const article = await createTestContent({ title: 'Test Article', type: 'ARTICLE' });

      await createTestLibraryItem(user.id, book.id);
      await createTestLibraryItem(user.id, article.id);

      const request = new Request('http://localhost:3000/api/library?type=BOOK');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { type: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.type).toBe('BOOK');
    });

    it('should filter by reading status', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Reading Now' });
      const content2 = await createTestContent({ title: 'Completed Book' });
      const content3 = await createTestContent({ title: 'Not Started' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      await createTestUserContentStatus(user.id, content1.id, 'READING');
      await createTestUserContentStatus(user.id, content2.id, 'COMPLETED');

      const request = new Request('http://localhost:3000/api/library?status=READING');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Reading Now');
    });

    it('should filter by author name', async() => {
      const user = await createTestUser();
      const author1 = await createTestAuthor('John Doe');
      const author2 = await createTestAuthor('Jane Smith');

      const content1 = await createTestContent({ title: 'Book by John', authorId: author1.id });
      const content2 = await createTestContent({ title: 'Book by Jane', authorId: author2.id });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?author=John');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Book by John');
    });

    it('should filter by search term in title', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'JavaScript Programming' });
      const content2 = await createTestContent({ title: 'Python Basics' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?search=JavaScript');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('JavaScript Programming');
    });

    it('should filter by search term in description', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({
        title: 'Book One',
        description: 'A comprehensive guide to testing',
      });
      const content2 = await createTestContent({
        title: 'Book Two',
        description: 'An introduction to databases',
      });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?search=testing');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Book One');
    });

    it('should filter by published year', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({
        title: '2023 Book',
        publishedDate: new Date('2023-06-15'),
      });
      const content2 = await createTestContent({
        title: '2024 Book',
        publishedDate: new Date('2024-03-20'),
      });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?publishedYear=2024');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('2024 Book');
    });

    it('should combine multiple filters', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Test Author');

      const content1 = await createTestContent({
        title: 'Matching Book',
        type: 'BOOK',
        authorId: author.id,
      });
      const content2 = await createTestContent({
        title: 'Non-matching Article',
        type: 'ARTICLE',
        authorId: author.id,
      });
      const content3 = await createTestContent({
        title: 'Matching Article',
        type: 'BOOK',
      });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      const request = new Request('http://localhost:3000/api/library?type=BOOK&author=Test');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(1);
      expect(data.items[0]!.content.title).toBe('Matching Book');
    });
  });

  // ============================================================================
  // Sorting Tests
  // ============================================================================

  describe('Sorting', () => {
    it('should sort by title ascending', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Zebra Book' });
      const content2 = await createTestContent({ title: 'Apple Book' });
      const content3 = await createTestContent({ title: 'Middle Book' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      const request = new Request('http://localhost:3000/api/library?sortBy=title&sortOrder=asc');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items).toHaveLength(3);
      expect(data.items[0]!.content.title).toBe('Apple Book');
      expect(data.items[1]!.content.title).toBe('Middle Book');
      expect(data.items[2]!.content.title).toBe('Zebra Book');
    });

    it('should sort by title descending', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({ title: 'Apple Book' });
      const content2 = await createTestContent({ title: 'Zebra Book' });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?sortBy=title&sortOrder=desc');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items[0]!.content.title).toBe('Zebra Book');
      expect(data.items[1]!.content.title).toBe('Apple Book');
    });

    it('should sort by published date', async() => {
      const user = await createTestUser();
      const content1 = await createTestContent({
        title: 'Newest',
        publishedDate: new Date('2024-01-01'),
      });
      const content2 = await createTestContent({
        title: 'Oldest',
        publishedDate: new Date('2020-01-01'),
      });
      const content3 = await createTestContent({
        title: 'Middle',
        publishedDate: new Date('2022-01-01'),
      });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);
      await createTestLibraryItem(user.id, content3.id);

      const request = new Request('http://localhost:3000/api/library?sortBy=publishedDate&sortOrder=desc');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items[0]!.content.title).toBe('Newest');
      expect(data.items[1]!.content.title).toBe('Middle');
      expect(data.items[2]!.content.title).toBe('Oldest');
    });

    it('should sort by author name', async() => {
      const user = await createTestUser();
      const authorZ = await createTestAuthor('Zebra Author');
      const authorA = await createTestAuthor('Apple Author');

      const content1 = await createTestContent({ title: 'Book Z', authorId: authorZ.id });
      const content2 = await createTestContent({ title: 'Book A', authorId: authorA.id });

      await createTestLibraryItem(user.id, content1.id);
      await createTestLibraryItem(user.id, content2.id);

      const request = new Request('http://localhost:3000/api/library?sortBy=author&sortOrder=asc');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{ items: Array<{ content: { title: string } }> }>(response);

      expect(data.items[0]!.content.title).toBe('Book A');
      expect(data.items[1]!.content.title).toBe('Book Z');
    });
  });

  // ============================================================================
  // Pagination Tests
  // ============================================================================

  describe('Pagination', () => {
    it('should paginate results with default limit', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 60; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
      }

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: unknown[];
        pagination: { total: number; limit: number; page: number; totalPages: number };
      }>(response);

      expect(data.items).toHaveLength(50);
      expect(data.pagination.total).toBe(60);
      expect(data.pagination.totalPages).toBe(2);
    });

    it('should support custom page size', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 30; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
      }

      const request = new Request('http://localhost:3000/api/library?limit=10');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: unknown[];
        pagination: { total: number; limit: number; totalPages: number };
      }>(response);

      expect(data.items).toHaveLength(10);
      expect(data.pagination.limit).toBe(10);
      expect(data.pagination.totalPages).toBe(3);
    });

    it('should navigate to page 2', async() => {
      const user = await createTestUser();

      for (let i = 1; i <= 25; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      const request = new Request('http://localhost:3000/api/library?page=2&limit=10');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: unknown[];
        pagination: { page: number; hasNextPage: boolean; hasPreviousPage: boolean };
      }>(response);

      expect(data.items).toHaveLength(10);
      expect(data.pagination.page).toBe(2);
      expect(data.pagination.hasPreviousPage).toBe(true);
      expect(data.pagination.hasNextPage).toBe(true);
    });

    it('should indicate no next page on last page', async() => {
      const user = await createTestUser();

      for (let i = 0; i < 15; i++) {
        const content = await createTestContent({ title: `Book ${i}` });
        await createTestLibraryItem(user.id, content.id);
      }

      const request = new Request('http://localhost:3000/api/library?page=2&limit=10');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: unknown[];
        pagination: { hasNextPage: boolean };
      }>(response);

      expect(data.items).toHaveLength(5);
      expect(data.pagination.hasNextPage).toBe(false);
    });

    it('should indicate no previous page on first page', async() => {
      const user = await createTestUser();
      const content = await createTestContent();
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/library?page=1');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        pagination: { hasPreviousPage: boolean };
      }>(response);

      expect(data.pagination.hasPreviousPage).toBe(false);
    });
  });

  // ============================================================================
  // Content Relations Tests
  // ============================================================================

  describe('Content Relations', () => {
    it('should include user content status in response', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Test Book' });
      await createTestLibraryItem(user.id, content.id);
      await createTestUserContentStatus(user.id, content.id, 'READING');

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{ content: { userStatuses: Array<{ status: string }> } }>;
      }>(response);

      expect(data.items[0]!.content.userStatuses).toHaveLength(1);
      expect(data.items[0]!.content.userStatuses[0]!.status).toBe('READING');
    });

    it('should include author information when available', async() => {
      const user = await createTestUser();
      const author = await createTestAuthor('Famous Author');
      const content = await createTestContent({ title: 'Great Book', authorId: author.id });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{ content: { author: { id: string; name: string } } }>;
      }>(response);

      expect(data.items[0]!.content.author?.name).toBe('Famous Author');
    });

    it('should handle content without author', async() => {
      const user = await createTestUser();
      const content = await createTestContent({ title: 'Authorless Article', authorId: null });
      await createTestLibraryItem(user.id, content.id);

      const request = new Request('http://localhost:3000/api/library');
      const event = {
        request,
        locals: { user },
      };

      const response = await GET(event as never);

      expect(response.status).toBe(200);
      const data = await parseJsonResponse<{
        items: Array<{ content: { author: null } }>;
      }>(response);

      expect(data.items[0]!.content.author).toBeNull();
    });
  });
});
