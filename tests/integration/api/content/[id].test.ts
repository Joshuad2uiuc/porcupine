/**
 * Integration Tests: Content by ID API
 *
 * Purpose: Test GET, PUT, DELETE operations on specific content
 * Testing Level: Integration (API routes with database)
 * Duration: < 5 seconds
 */


import { beforeEach, describe, expect, test, vi } from 'vitest';

import { db } from '~/lib/db';
import { GET, PUT, DELETE } from '~/routes/api/content/[id]';

// Mock SolidJS router to avoid window dependency in node environment
vi.mock('@solidjs/router', () => ({
  json: (data: unknown, init?: ResponseInit) => Response.json(data, init)
}));

// ============================================================================
// TEST SETUP
// ============================================================================

interface MockEvent {
  request: Request;
  params: { id: string };
  locals?: {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
    };
  };
}

const TEST_USER = {
  id: 'test-content-user',
  email: 'content@example.com',
  name: 'Content User',
  role: 'USER'
};

const ADMIN_USER = {
  id: 'test-admin-user',
  email: 'admin@example.com',
  name: 'Admin User',
  role: 'ADMIN'
};

async function createMockGetEvent(contentId: string): Promise<MockEvent> {
  return {
    request: new Request(`http://localhost:3000/api/content/${contentId}`, {
      method: 'GET'
    }),
    params: { id: contentId }
  };
}

async function createMockPutEvent(contentId: string, body: unknown, user = ADMIN_USER): Promise<MockEvent> {
  return {
    request: new Request(`http://localhost:3000/api/content/${contentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }),
    params: { id: contentId },
    locals: { user }
  };
}

async function createMockDeleteEvent(contentId: string, user = ADMIN_USER): Promise<MockEvent> {
  return {
    request: new Request(`http://localhost:3000/api/content/${contentId}`, {
      method: 'DELETE'
    }),
    params: { id: contentId },
    locals: { user }
  };
}

// Test data cleanup
async function cleanupTestData(...userIds: string[]): Promise<void> {
  for (const userId of userIds) {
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
  }

  // Clean up test data
  await db.author.deleteMany({
    where: { name: { in: ['Test Author', 'Updated Author'] } }
  });
  await db.domain.deleteMany({
    where: { name: { in: ['contenttest.com', 'updated.com'] } }
  });
}

beforeEach(async() => {
  await cleanupTestData(TEST_USER.id, ADMIN_USER.id);

  // Create test users
  await db.user.create({
    data: {
      id: TEST_USER.id,
      email: TEST_USER.email,
      name: TEST_USER.name,
      handle: 'contentuser',
      passwordHash: 'hashed',
      role: 'USER'
    }
  });

  await db.user.create({
    data: {
      id: ADMIN_USER.id,
      email: ADMIN_USER.email,
      name: ADMIN_USER.name,
      handle: 'adminuser',
      passwordHash: 'hashed',
      role: 'ADMIN'
    }
  });
});

// ============================================================================
// GET CONTENT BY ID TESTS
// ============================================================================

describe('GET /api/content/:id', () => {
  test('returns content by ID with all related data', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const author = await db.author.create({
      data: { name: 'Test Author' }
    });

    const content = await db.content.create({
      data: {
        title: 'Test Article',
        description: 'Test description',
        type: 'ARTICLE',
        url: 'https://contenttest.com/article',
        domainId: domain.id,
        authorId: author.id,
        readingTime: 5,
        publishedDate: new Date('2024-01-01'),
        firstCatalogedBy: TEST_USER.id
      }
    });

    const event = await createMockGetEvent(content.id);
    const response = await GET(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.id).toBe(content.id);
    expect(data.title).toBe('Test Article');
    expect(data.description).toBe('Test description');
    expect(data.type).toBe('article');
    expect(data.url).toBe('https://contenttest.com/article');
  });

  test('returns 404 for non-existent content ID', async() => {
    const event = await createMockGetEvent('clnonexistent123');
    const response = await GET(event as never);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toContain('not found');
  });

  test('returns content without optional fields', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Minimal Content',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    const event = await createMockGetEvent(content.id);
    const response = await GET(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.title).toBe('Minimal Content');
    expect(data.description).toBeUndefined();
    expect(data.url).toBeUndefined();
  });

  test('includes author information when present', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const author = await db.author.create({
      data: { name: 'Test Author' }
    });

    const content = await db.content.create({
      data: {
        title: 'Article with Author',
        type: 'ARTICLE',
        domainId: domain.id,
        authorId: author.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    const event = await createMockGetEvent(content.id);
    const response = await GET(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.authorId).toBe(author.id);
  });
});

// ============================================================================
// UPDATE CONTENT TESTS
// ============================================================================

describe('PUT /api/content/:id', () => {
  test('updates content with valid data', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Original Title',
        description: 'Original description',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockPutEvent(content.id, {
      title: 'Updated Title',
      description: 'Updated description'
    });

    const response = await PUT(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.title).toBe('Updated Title');
    expect(data.description).toBe('Updated description');

    // Verify in database
    const updated = await db.content.findUnique({
      where: { id: content.id }
    });
    expect(updated?.title).toBe('Updated Title');
    expect(updated?.description).toBe('Updated description');
  });

  test('updates only specified fields', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Original Title',
        description: 'Original description',
        type: 'ARTICLE',
        readingTime: 5,
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockPutEvent(content.id, {
      title: 'New Title'
    });

    const response = await PUT(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.title).toBe('New Title');
    expect(data.description).toBe('Original description');
  });

  test('returns 403 for non-admin user', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Article',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    const event = await createMockPutEvent(
      content.id,
      { title: 'Hacked Title' },
      TEST_USER
    );

    const response = await PUT(event as never);
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data.error).toContain('Forbidden');
  });

  test('returns 404 for non-existent content', async() => {
    const event = await createMockPutEvent('clnonexistent123', {
      title: 'Updated'
    });

    const response = await PUT(event as never);

    expect(response.status).toBe(404);
  });

  test('validates title length constraints', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Original',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockPutEvent(content.id, {
      title: 'a'.repeat(501) // Exceeds MAX_CONTENT_TITLE_LENGTH (500)
    });

    const response = await PUT(event as never);

    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('updates content type', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Content',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockPutEvent(content.id, {
      type: 'essay'
    });

    const response = await PUT(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.type).toBe('essay');
  });

  test('updates author via authorName', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const oldAuthor = await db.author.create({
      data: { name: 'Test Author' }
    });

    const content = await db.content.create({
      data: {
        title: 'Article',
        type: 'ARTICLE',
        domainId: domain.id,
        authorId: oldAuthor.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockPutEvent(content.id, {
      authorName: 'Updated Author'
    });

    const response = await PUT(event as never);
    await response.json();

    expect(response.status).toBe(200);

    // Verify author was created/updated
    const updatedContent = await db.content.findUnique({
      where: { id: content.id },
      include: { author: true }
    });
    expect(updatedContent?.author?.name).toBe('Updated Author');
  });
});

// ============================================================================
// DELETE CONTENT TESTS
// ============================================================================

describe('DELETE /api/content/:id', () => {
  test('deletes content successfully', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'To Delete',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = await createMockDeleteEvent(content.id);
    const response = await DELETE(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    // Verify content was soft-deleted
    const deleted = await db.content.findUnique({
      where: { id: content.id }
    });
    expect(deleted?.deletedAt).toBeDefined();
  });

  test('returns 404 for non-existent content', async() => {
    const event = await createMockDeleteEvent('clnonexistent123');
    const response = await DELETE(event as never);

    expect(response.status).toBe(404);
  });

  test('returns 401 for unauthenticated request', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Article',
        type: 'ARTICLE',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    const event = {
      request: new Request(`http://localhost:3000/api/content/${content.id}`, {
        method: 'DELETE'
      }),
      params: { id: content.id }
      // No locals.user - unauthenticated
    };

    const response = await DELETE(event as never);

    expect(response.status).toBe(401);
  });

  test('cascades delete to related library items', async() => {
    const domain = await db.domain.create({
      data: {
        name: 'contenttest.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const content = await db.content.create({
      data: {
        title: 'Book to Delete',
        type: 'BOOK',
        domainId: domain.id,
        firstCatalogedBy: ADMIN_USER.id
      }
    });

    // Add to library
    await db.libraryItem.create({
      data: {
        userId: TEST_USER.id,
        contentId: content.id
      }
    });

    const event = await createMockDeleteEvent(content.id);
    await DELETE(event as never);

    // Verify library item was also deleted (cascaded)
    const libraryItem = await db.libraryItem.findFirst({
      where: { contentId: content.id }
    });
    expect(libraryItem).toBeNull();
  });
});

// ============================================================================
// PARAM VALIDATION TESTS
// ============================================================================

describe('Content ID Param Validation', () => {
  test('validates CUID format for content ID', async() => {
    const event = await createMockGetEvent('invalid-id-format');
    const response = await GET(event as never);

    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  test('handles empty content ID', async() => {
    const event = await createMockGetEvent('');
    const response = await GET(event as never);

    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});
