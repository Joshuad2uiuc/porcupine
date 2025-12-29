/**
 * Search API Integration Tests
 *
 * Tests the /api/search endpoint with real database interactions.
 * Validates content search, user search, type filtering, and pagination.
 */

import type { User } from '@prisma/client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { hashPassword } from '~/lib/auth';
import { db } from '~/lib/db';
import { GET } from '~/routes/api/search';
import type { SearchRouteResponse } from '~/shared/types/api';

// Test constants
const TEST_USER_EMAIL = 'search-test@example.com';
const TEST_USER_PASSWORD = 'securepass123';
const TEST_USER_NAME = 'Search Test User';
const TEST_USER_HANDLE = 'searchtest';

const SECOND_USER_EMAIL = 'search-second@example.com';
const SECOND_USER_NAME = 'Another User';
const SECOND_USER_HANDLE = 'anotheruser';

const HTTP_OK = 200;
const DEFAULT_LIMIT = 20;

// eslint-disable-next-line max-statements
describe('GET /api/search', () => {
  let testUser: User;
  let secondUser: User;
  let contentIds: string[] = [];
  let authorIds: string[] = [];
  let domainIds: string[] = [];

  // Helper function to create test content
  const createTestContent = async(authorId: string, userId: string, domainId?: string) => {
    const contentData = [
      {
        title: 'Introduction to SolidJS',
        description: 'A comprehensive guide to SolidJS framework',
        type: 'ARTICLE' as const,
        url: 'https://example.com/solidjs',
        authorId,
        domainId,
        firstCatalogedBy: userId,
      },
      {
        title: 'Advanced TypeScript Patterns',
        description: 'Deep dive into TypeScript generics and patterns',
        type: 'BOOK' as const,
        authorId,
        firstCatalogedBy: userId,
      },
      {
        title: 'React vs SolidJS Performance',
        description: 'Comparing frontend frameworks',
        type: 'ARTICLE' as const,
        authorId,
        firstCatalogedBy: userId,
      },
      {
        title: 'Database Design Principles',
        description: 'Best practices for database schema design',
        type: 'PAPER' as const,
        authorId,
        firstCatalogedBy: userId,
      },
      {
        title: 'Building Modern Web Apps',
        description: 'End-to-end guide for web development',
        type: 'BOOK' as const,
        authorId,
        firstCatalogedBy: userId,
      },
    ];

    for (const data of contentData) {
      const content = await db.content.create({ data });
      contentIds.push(content.id);
    }
  };

  // Setup: Create test users and content before each test
  beforeEach(async() => {
    const passwordHash = await hashPassword(TEST_USER_PASSWORD);

    testUser = await db.user.create({
      data: {
        email: TEST_USER_EMAIL,
        passwordHash,
        name: TEST_USER_NAME,
        handle: TEST_USER_HANDLE,
      },
    });

    secondUser = await db.user.create({
      data: {
        email: SECOND_USER_EMAIL,
        passwordHash,
        name: SECOND_USER_NAME,
        handle: SECOND_USER_HANDLE,
      },
    });

    const author = await db.author.create({
      data: { name: 'Test Author' },
    });
    authorIds.push(author.id);

    const domain = await db.domain.create({
      data: { name: `example-${testUser.id.slice(0, 8)}.com` },
    });
    domainIds.push(domain.id);

    await createTestContent(author.id, testUser.id, domain.id);
  });

  // Cleanup: Delete test data after each test in correct order for foreign keys
  afterEach(async() => {
    // Delete content first (references author, domain, user)
    for (const contentId of contentIds) {
      await db.content.delete({
        where: { id: contentId },
      });
    }
    contentIds = [];

    // Delete follows (references users)
    await db.follow.deleteMany({
      where: {
        OR: [
          { followerId: testUser.id },
          { followingId: testUser.id },
          { followerId: secondUser.id },
          { followingId: secondUser.id },
        ],
      },
    });

    // Delete authors
    for (const authorId of authorIds) {
      await db.author.delete({
        where: { id: authorId },
      });
    }
    authorIds = [];

    // Delete domains
    for (const domainId of domainIds) {
      await db.domain.delete({
        where: { id: domainId },
      });
    }
    domainIds = [];

    // Delete users
    await db.user.delete({
      where: { id: secondUser.id },
    });
    await db.user.delete({
      where: { id: testUser.id },
    });
  });

  // Helper function to create authenticated request event
  const createAuthenticatedEvent = (url: string, user: User) => ({
    request: new Request(url, { method: 'GET' }),
    locals: { user },
  } as Parameters<typeof GET>[0]);

  // ============================================================================
  // Authentication Tests
  // ============================================================================

  it('should require authenticated user', async() => {
    const event = {
      request: new Request('http://localhost:3000/api/search?q=test', {
        method: 'GET',
      }),
      locals: {}
    } as unknown as Parameters<typeof GET>[0];

    // The route expects event.locals.user to be set by middleware
    // Calling without it should cause an error since user is required
    await expect(GET(event)).rejects.toThrow();
  });

  // ============================================================================
  // Content Search Tests
  // ============================================================================

  it('should search content by query', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS',
      testUser
    );

    const response = await GET(event);
    expect(response.status).toBe(HTTP_OK);

    const data: SearchRouteResponse = await response.json();
    expect(data.query).toBe('SolidJS');
    expect(data.type).toBe('all');
    expect(data.contentResults.length).toBeGreaterThan(0);

    // Should find content with SolidJS in title
    const solidjsContent = data.contentResults.filter(c =>
      c.title.toLowerCase().includes('solidjs')
    );
    expect(solidjsContent.length).toBeGreaterThan(0);
  });

  it('should return content with complete structure', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeGreaterThan(0);
    const firstResult = data.contentResults[0];

    // Verify required fields
    expect(firstResult).toHaveProperty('id');
    expect(firstResult).toHaveProperty('title');
    expect(firstResult).toHaveProperty('type');
    expect(firstResult).toHaveProperty('createdAt');
    expect(firstResult).toHaveProperty('updatedAt');

    // Verify date formats are ISO strings
    expect(typeof firstResult?.createdAt).toBe('string');
    expect(typeof firstResult?.updatedAt).toBe('string');
    expect(new Date(firstResult?.createdAt ?? '').toISOString()).toBe(firstResult?.createdAt);
  });

  it('should include optional content fields when present', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Find content with all optional fields
    const contentWithUrl = data.contentResults.find(c => c.url);
    expect(contentWithUrl).toBeDefined();
    expect(contentWithUrl?.url).toContain('http');

    const contentWithAuthor = data.contentResults.find(c => c.author);
    expect(contentWithAuthor).toBeDefined();
    expect(contentWithAuthor?.author).toHaveProperty('name');
    expect(contentWithAuthor?.author).toHaveProperty('id');

    const contentWithDescription = data.contentResults.find(c => c.description);
    expect(contentWithDescription).toBeDefined();
    expect(typeof contentWithDescription?.description).toBe('string');
  });

  it('should search by author name', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=Test Author&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeGreaterThan(0);
    // At least one result should have the test author
    const hasTestAuthor = data.contentResults.some(
      content => content.author?.name === 'Test Author'
    );
    expect(hasTestAuthor).toBe(true);
  });

  // ============================================================================
  // User Search Tests
  // ============================================================================

  it('should search users by name', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=Another&type=user',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.userResults.length).toBeGreaterThan(0);
    const foundUser = data.userResults.find(u => u.handle === SECOND_USER_HANDLE);
    expect(foundUser).toBeDefined();
    expect(foundUser?.displayName).toBe(SECOND_USER_NAME);
  });

  it('should search users by handle', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=anotheruser&type=user',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.userResults.length).toBeGreaterThan(0);
    const foundUser = data.userResults.find(u => u.handle === SECOND_USER_HANDLE);
    expect(foundUser).toBeDefined();
  });

  it('should return user results with follow status', async() => {
    // Create a follow relationship
    await db.follow.create({
      data: {
        followerId: testUser.id,
        followingId: secondUser.id,
      },
    });

    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=anotheruser&type=user',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    const foundUser = data.userResults.find(u => u.handle === SECOND_USER_HANDLE);
    expect(foundUser).toBeDefined();
    expect(foundUser?.isFollowing).toBe(true);
    expect(foundUser?.followers).toBe(1);
    expect(foundUser?.following).toBe(0);
    expect(foundUser).toHaveProperty('joinDate');
  });

  it('should return false for isFollowing when not following', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=anotheruser&type=user',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    const foundUser = data.userResults.find(u => u.handle === SECOND_USER_HANDLE);
    expect(foundUser).toBeDefined();
    expect(foundUser?.isFollowing).toBe(false);
  });

  // ============================================================================
  // Type Filtering Tests
  // ============================================================================

  it('should search all types by default', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=test',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.type).toBe('all');
    // Should search both content and users
    expect(data.contentTotal).toBeGreaterThanOrEqual(0);
    expect(data.userTotal).toBeGreaterThanOrEqual(0);
    expect(data.total).toBe(data.contentTotal + data.userTotal);
  });

  it('should filter by type=content', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.type).toBe('content');
    expect(data.contentResults.length).toBeGreaterThan(0);
    expect(data.userResults.length).toBe(0);
    expect(data.userTotal).toBe(0);
  });

  it('should filter by type=user', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=user&type=user',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.type).toBe('user');
    expect(data.userResults.length).toBeGreaterThan(0);
    expect(data.contentResults.length).toBe(0);
    expect(data.contentTotal).toBe(0);
  });

  it('should filter by specific content type ARTICLE', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=article',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeGreaterThan(0);
    // All results should be ARTICLE type
    for (const content of data.contentResults) {
      expect(content.type).toBe('ARTICLE');
    }
    expect(data.userResults.length).toBe(0);
  });

  it('should filter by specific content type BOOK', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=book',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeGreaterThan(0);
    // All results should be BOOK type
    for (const content of data.contentResults) {
      expect(content.type).toBe('BOOK');
    }
  });

  it('should filter by specific content type PAPER', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=paper',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeGreaterThan(0);
    // All results should be PAPER type
    for (const content of data.contentResults) {
      expect(content.type).toBe('PAPER');
    }
  });

  // ============================================================================
  // Pagination Tests
  // ============================================================================

  it('should apply default limit of 20', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Should not exceed default limit
    expect(data.contentResults.length).toBeLessThanOrEqual(DEFAULT_LIMIT);
  });

  it('should respect custom limit parameter', async() => {
    const customLimit = 2;
    const event = createAuthenticatedEvent(
      `http://localhost:3000/api/search?q=&type=content&limit=${customLimit}`,
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBeLessThanOrEqual(customLimit);
    // Total should still reflect all matching items
    expect(data.contentTotal).toBeGreaterThanOrEqual(data.contentResults.length);
  });

  it('should respect offset parameter for pagination', async() => {
    // First request without offset
    const event1 = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=content&limit=2',
      testUser
    );
    const response1 = await GET(event1);
    const data1: SearchRouteResponse = await response1.json();

    // Second request with offset
    const event2 = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=content&limit=2&offset=2',
      testUser
    );
    const response2 = await GET(event2);
    const data2: SearchRouteResponse = await response2.json();

    // Verify pagination works - results should be non-empty and totals consistent
    const ids1 = data1.contentResults.map(c => c.id);
    const ids2 = data2.contentResults.map(c => c.id);

    // Both pages should have results (if there's enough content)
    expect(ids1.length).toBeGreaterThan(0);

    // Total should be the same for both requests
    expect(data1.contentTotal).toBe(data2.contentTotal);

    // If we have results on page 2, they shouldn't be in page 1's IDs
    // (but only check if we have results on both pages)
    if (ids2.length > 0 && data1.contentTotal > 2) {
      for (const id of ids2) {
        expect(ids1).not.toContain(id);
      }
    }
  });

  it('should split limit between content and users for type=all', async() => {
    const customLimit = 10;
    const event = createAuthenticatedEvent(
      `http://localhost:3000/api/search?q=test&type=all&limit=${customLimit}`,
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Each type should get floor(limit/2) = 5 results max
    const halfLimit = Math.floor(customLimit / 2);
    expect(data.contentResults.length).toBeLessThanOrEqual(halfLimit);
    expect(data.userResults.length).toBeLessThanOrEqual(halfLimit);
  });

  // ============================================================================
  // Empty Results Tests
  // ============================================================================

  it('should return empty results for non-matching query', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=zzzznonexistent12345&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.contentResults.length).toBe(0);
    expect(data.contentTotal).toBe(0);
  });

  it('should handle empty query string', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(response.status).toBe(HTTP_OK);
    expect(data.query).toBe('');
    // Should return all content when query is empty
    expect(data.contentResults.length).toBeGreaterThan(0);
  });

  it('should handle missing query parameter', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(response.status).toBe(HTTP_OK);
    expect(data.query).toBe('');
    // Should return all content when query is missing
    expect(data.contentResults.length).toBeGreaterThan(0);
  });

  // ============================================================================
  // Response Structure Tests
  // ============================================================================

  it('should return complete response structure', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=test&type=all',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Verify all required fields in response
    expect(data).toHaveProperty('contentResults');
    expect(data).toHaveProperty('userResults');
    expect(data).toHaveProperty('contentTotal');
    expect(data).toHaveProperty('userTotal');
    expect(data).toHaveProperty('total');
    expect(data).toHaveProperty('query');
    expect(data).toHaveProperty('type');
    expect(data).toHaveProperty('results'); // Legacy support

    // Verify types
    expect(Array.isArray(data.contentResults)).toBe(true);
    expect(Array.isArray(data.userResults)).toBe(true);
    expect(typeof data.contentTotal).toBe('number');
    expect(typeof data.userTotal).toBe('number');
    expect(typeof data.total).toBe('number');
    expect(typeof data.query).toBe('string');
    expect(typeof data.type).toBe('string');
    expect(Array.isArray(data.results)).toBe(true);
  });

  it('should include legacy results field matching contentResults', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Legacy results should match contentResults
    expect(data.results).toEqual(data.contentResults);
  });

  it('should calculate total correctly', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=test&type=all',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(data.total).toBe(data.contentTotal + data.userTotal);
  });

  // ============================================================================
  // Edge Cases
  // ============================================================================

  it('should handle special characters in query', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS%20%26%20React&type=content',
      testUser
    );

    const response = await GET(event);
    expect(response.status).toBe(HTTP_OK);
  });

  it('should handle quoted phrases in query', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=%22Introduction%20to%22&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    expect(response.status).toBe(HTTP_OK);
    // Should find exact phrase matches
    const matchingContent = data.contentResults.filter(c =>
      c.title.toLowerCase().includes('introduction to')
    );
    expect(matchingContent.length).toBeGreaterThan(0);
  });

  it('should handle very long query strings', async() => {
    const longQuery = 'test '.repeat(100);
    const event = createAuthenticatedEvent(
      `http://localhost:3000/api/search?q=${encodeURIComponent(longQuery)}&type=content`,
      testUser
    );

    const response = await GET(event);
    expect(response.status).toBe(HTTP_OK);
  });

  it('should handle invalid type parameter gracefully', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=test&type=invalidtype',
      testUser
    );

    const response = await GET(event);
    expect(response.status).toBe(HTTP_OK);

    const data: SearchRouteResponse = await response.json();
    // Should return empty results for invalid type
    expect(data.contentResults.length).toBe(0);
    expect(data.userResults.length).toBe(0);
  });

  it('should handle negative offset parameter', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=test&type=content&offset=-1',
      testUser
    );

    // Negative offset should throw an error from Prisma since skip must be non-negative
    await expect(GET(event)).rejects.toThrow();
  });

  it('should return domain name when present', async() => {
    const event = createAuthenticatedEvent(
      'http://localhost:3000/api/search?q=SolidJS&type=content',
      testUser
    );

    const response = await GET(event);
    const data: SearchRouteResponse = await response.json();

    // Find content with domain
    const contentWithDomain = data.contentResults.find(c => c.domainName);
    expect(contentWithDomain).toBeDefined();
    // Domain name should match the unique domain we created
    expect(contentWithDomain?.domainName).toMatch(/^example-\w{8}\.com$/);
  });
});
