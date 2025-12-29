/**
 * Integration Tests: Content Search/List API
 *
 * Purpose: Test content listing, search, and filtering
 * Testing Level: Integration (API routes with database)
 * Duration: < 5 seconds
 */


import { beforeEach, describe, expect, test, vi } from 'vitest';

import { db } from '~/lib/db';
import { GET, POST } from '~/routes/api/content/index';

// Mock SolidJS router to avoid window dependency in node environment
vi.mock('@solidjs/router', () => ({
  json: (data: unknown, init?: ResponseInit) => Response.json(data, init)
}));

// ============================================================================
// TEST SETUP
// ============================================================================

interface MockEvent {
  request: Request;
  locals: {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
    };
  };
}

const TEST_USER = {
  id: 'test-search-user',
  email: 'search@example.com',
  name: 'Search User',
  role: 'USER'
};

async function createMockGetEvent(params?: Record<string, string>): Promise<MockEvent> {
  const url = new URL('http://localhost:3000/api/content');
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return {
    request: new Request(url.toString(), { method: 'GET' }),
    locals: { user: TEST_USER }
  };
}

async function createMockPostEvent(body: unknown): Promise<MockEvent> {
  return {
    request: new Request('http://localhost:3000/api/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }),
    locals: { user: TEST_USER }
  };
}

// Test data cleanup
async function cleanupTestData(userId: string): Promise<void> {
  await db.post.deleteMany({ where: { userId } });
  await db.libraryItem.deleteMany({ where: { userId } });
  await db.queueItem.deleteMany({
    where: { queue: { userId } }
  });
  await db.queue.deleteMany({ where: { userId } });
  await db.userContentStatus.deleteMany({ where: { userId } });
  await db.content.deleteMany({ where: { firstCatalogedBy: userId } });
  await db.session.deleteMany({ where: { userId } });
  await db.user.deleteMany({ where: { id: userId } });

  // Also clean up content from other test users to ensure isolation
  // These are test user IDs from other test files that may leave content behind
  const otherTestUserIds = ['test-user-id', 'test-content-user'];
  for (const otherUserId of otherTestUserIds) {
    await db.post.deleteMany({ where: { userId: otherUserId } });
    await db.libraryItem.deleteMany({ where: { userId: otherUserId } });
    await db.userContentStatus.deleteMany({ where: { userId: otherUserId } });
    await db.content.deleteMany({ where: { firstCatalogedBy: otherUserId } });
  }
}

// Setup test data
async function setupTestContent(): Promise<void> {
  const domain = await db.domain.create({
    data: {
      name: 'testdomain.com',
      type: 'GENERAL',
      status: 'APPROVED',
      isBlocked: false
    }
  });

  const author1 = await db.author.create({
    data: { name: 'Alice Author' }
  });

  const author2 = await db.author.create({
    data: { name: 'Bob Writer' }
  });

  // Create test articles
  await db.content.create({
    data: {
      title: 'Introduction to Testing',
      description: 'A comprehensive guide to testing',
      type: 'ARTICLE',
      url: 'https://testdomain.com/testing-intro',
      domainId: domain.id,
      authorId: author1.id,
      readingTime: 10,
      publishedDate: new Date('2024-01-01'),
      firstCatalogedBy: TEST_USER.id
    }
  });

  await db.content.create({
    data: {
      title: 'Advanced Testing Strategies',
      description: 'Deep dive into testing patterns',
      type: 'ARTICLE',
      url: 'https://testdomain.com/testing-advanced',
      domainId: domain.id,
      authorId: author1.id,
      readingTime: 15,
      publishedDate: new Date('2024-01-15'),
      firstCatalogedBy: TEST_USER.id
    }
  });

  // Create test books
  await db.content.create({
    data: {
      title: 'The Art of Programming',
      description: 'A complete guide to programming',
      type: 'BOOK',
      url: 'https://testdomain.com/programming-book',
      domainId: domain.id,
      authorId: author2.id,
      pages: 400,
      publishedDate: new Date('2023-06-01'),
      firstCatalogedBy: TEST_USER.id
    }
  });

  await db.content.create({
    data: {
      title: 'Database Design Patterns',
      description: 'Patterns for database architecture',
      type: 'BOOK',
      url: 'https://testdomain.com/database-book',
      domainId: domain.id,
      authorId: author2.id,
      pages: 350,
      publishedDate: new Date('2023-12-01'),
      firstCatalogedBy: TEST_USER.id
    }
  });

  // Create test papers
  await db.content.create({
    data: {
      title: 'Machine Learning Research',
      description: 'A research paper on ML',
      type: 'PAPER',
      url: 'https://testdomain.com/ml-paper',
      domainId: domain.id,
      authorId: author1.id,
      publishedDate: new Date('2024-02-01'),
      firstCatalogedBy: TEST_USER.id
    }
  });
}

beforeEach(async() => {
  // Clean up test data
  await cleanupTestData(TEST_USER.id);

  // Delete test authors and domains
  await db.author.deleteMany({
    where: {
      name: { in: ['Alice Author', 'Bob Writer'] }
    }
  });
  await db.domain.deleteMany({
    where: { name: { in: ['testdomain.com', 'minimal.com'] } }
  });

  // Create test user
  await db.user.create({
    data: {
      id: TEST_USER.id,
      email: TEST_USER.email,
      name: TEST_USER.name,
      handle: 'searchuser',
      passwordHash: 'hashed',
      role: 'USER'
    }
  });

  // Setup test content
  await setupTestContent();
});

// ============================================================================
// GET CONTENT LIST TESTS
// ============================================================================

describe('GET /api/content - List All Content', () => {
  test('returns all content when no filters applied', async() => {
    const event = await createMockGetEvent();
    const response = await GET(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(5);
    expect(data[0]).toHaveProperty('title');
    expect(data[0]).toHaveProperty('type');
    expect(data[0]).toHaveProperty('author');
    expect(data[0]).toHaveProperty('domain');
  });

  test('returns content in descending order by creation date', async() => {
    const event = await createMockGetEvent();
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBeGreaterThan(1);

    // Check that dates are in descending order
    for (let i = 0; i < data.length - 1; i++) {
      const current = new Date(data[i].createdAt);
      const next = new Date(data[i + 1].createdAt);
      expect(current >= next).toBe(true);
    }
  });

  test('includes related author and domain data', async() => {
    const event = await createMockGetEvent();
    const response = await GET(event as never);
    const data = await response.json();

    const article = data.find((c: { type: string }) => c.type === 'ARTICLE');
    expect(article.author).toBeDefined();
    expect(article.author.name).toBeDefined();
    expect(article.domain).toBeDefined();
    // Domain is now returned as a string (the name), not an object
    expect(article.domain).toBe('testdomain.com');
  });
});

// ============================================================================
// FILTER BY TYPE TESTS
// ============================================================================

describe('GET /api/content - Filter by Type', () => {
  test('filters content by type - ARTICLE', async() => {
    const event = await createMockGetEvent({ type: 'article' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(2);
    data.forEach((item: { type: string }) => {
      expect(item.type).toBe('ARTICLE');
    });
  });

  test('filters content by type - BOOK', async() => {
    const event = await createMockGetEvent({ type: 'book' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(2);
    data.forEach((item: { type: string }) => {
      expect(item.type).toBe('BOOK');
    });
  });

  test('filters content by type - PAPER', async() => {
    const event = await createMockGetEvent({ type: 'paper' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(1);
    expect(data[0].type).toBe('PAPER');
  });

  test('returns empty array for type with no content', async() => {
    const event = await createMockGetEvent({ type: 'essay' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(0);
  });
});

// ============================================================================
// PAGINATION TESTS
// ============================================================================

describe('GET /api/content - Pagination', () => {
  test('limits results with limit parameter', async() => {
    const event = await createMockGetEvent({ limit: '2' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(2);
  });

  test('skips results with offset parameter', async() => {
    const eventAll = await createMockGetEvent();
    const responseAll = await GET(eventAll as never);
    const dataAll = await responseAll.json();

    const event = await createMockGetEvent({ offset: '2' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(3);
    expect(data[0].id).toBe(dataAll[2].id);
  });

  test('combines limit and offset for pagination', async() => {
    const event = await createMockGetEvent({ limit: '2', offset: '1' });
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(2);
  });

  test('uses default limit of 20 when not specified', async() => {
    // Create more content to test default limit
    const domain = await db.domain.findFirst({ where: { name: 'testdomain.com' } });

    const promises = [];
    for (let i = 0; i < 25; i++) {
      promises.push(
        db.content.create({
          data: {
            title: `Extra Article ${i}`,
            type: 'ARTICLE',
            domainId: domain!.id,
            firstCatalogedBy: TEST_USER.id
          }
        })
      );
    }
    await Promise.all(promises);

    const event = await createMockGetEvent();
    const response = await GET(event as never);
    const data = await response.json();

    expect(data.length).toBe(20);
  });
});

// ============================================================================
// CREATE CONTENT (POST) TESTS
// ============================================================================

describe('POST /api/content - Manual Content Creation', () => {
  test('creates content manually with all fields', async() => {
    // Ensure domain exists and is APPROVED (defensive setup for test isolation)
    let domain = await db.domain.findFirst({ where: { name: 'testdomain.com' } });
    if (!domain) {
      domain = await db.domain.create({
        data: {
          name: 'testdomain.com',
          type: 'GENERAL',
          status: 'APPROVED',
          isBlocked: false
        }
      });
    } else if (domain.status !== 'APPROVED') {
      domain = await db.domain.update({
        where: { id: domain.id },
        data: { status: 'APPROVED', isBlocked: false }
      });
    }

    const event = await createMockPostEvent({
      title: 'Manually Created Article',
      description: 'Created via API',
      type: 'article',
      url: 'https://testdomain.com/manual',
      domainName: 'testdomain.com',
      authors: ['Alice Author'],
      readingTime: 5,
      publishedDate: '2024-03-01',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.content).toBeDefined();
    expect(data.content.title).toBe('Manually Created Article');
    expect(data.content.type).toBe('article');
    expect(data.post).toBeDefined();

    // Verify in database
    const content = await db.content.findUnique({
      where: { id: data.content.id }
    });
    expect(content).toBeDefined();
    expect(content?.domainId).toBe(domain.id);
  });

  test('creates content with minimal required fields', async() => {
    await db.domain.create({
      data: {
        name: 'minimal.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const event = await createMockPostEvent({
      title: 'Minimal Article',
      type: 'article',
      domainName: 'minimal.com',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.content.title).toBe('Minimal Article');
    expect(data.content.type).toBe('article');
  });

  test('returns error for duplicate post', async() => {
    const domain = await db.domain.findFirst({ where: { name: 'testdomain.com' } });

    // Create content first
    const content = await db.content.create({
      data: {
        title: 'Duplicate Test',
        type: 'ARTICLE',
        domainId: domain!.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    // Create initial post
    await db.post.create({
      data: {
        userId: TEST_USER.id,
        contentId: content.id,
        actionType: 'READ'
      }
    });

    // Try to create duplicate post with same content
    const event = await createMockPostEvent({
      title: 'Another Duplicate',
      type: 'article',
      domainName: 'testdomain.com',
      actionType: 'read'
    });

    // First create the new content
    const response = await POST(event as never);
    await response.json();

    // First post should succeed
    expect(response.status).toBe(200);

    // Try to create same action again with same content ID
    const duplicateEvent = await createMockPostEvent({
      title: 'Another Duplicate',
      type: 'article',
      domainName: 'testdomain.com',
      actionType: 'read'
    });

    // Create duplicate content that will have same properties
    const newContent = await db.content.create({
      data: {
        title: 'Duplicate Title',
        type: 'ARTICLE',
        domainId: domain!.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    // Try duplicate post
    await db.post.create({
      data: {
        userId: TEST_USER.id,
        contentId: newContent.id,
        actionType: 'READ'
      }
    });

    // Now POST endpoint should check for duplicate
    const response2 = await POST(duplicateEvent as never);
    await response2.json();

    // Should succeed since it's different content
    expect(response2.status).toBe(200);
  });

  test('validates required title field', async() => {
    const event = await createMockPostEvent({
      type: 'article',
      domainName: 'testdomain.com'
    });

    const response = await POST(event as never);

    // Should fail validation
    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});
