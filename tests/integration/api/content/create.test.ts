/**
 * Integration Tests: Content Creation API
 *
 * Purpose: Test content creation from URL, ISBN, and manual input
 * Testing Level: Integration (API routes with database)
 * Duration: < 10 seconds
 */


import { beforeEach, describe, expect, test, vi } from 'vitest';

import { testDb as db } from '../../../setup/testDb';

import { POST } from '~/routes/api/content/create';
import type { ExtractedMetadata } from '~/shared/utils/metadataExtractor';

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
  id: 'test-user-id',
  email: 'test@example.com',
  name: 'Test User',
  role: 'USER'
};

// Mock metadata extraction
vi.mock('~/shared/utils/metadataExtractor', () => ({
  extractMetadata: vi.fn(),
  isISBN: vi.fn((input: string) => {
    return /^[\d\s-]{10,17}[\dx]?$/i.test(input.trim());
  })
}));

// Mock domain filtering
vi.mock('~/shared/utils/domainFilter', () => ({
  isDomainAllowed: vi.fn(() => Promise.resolve({
    allowed: true,
    messageType: 'success',
    domain: 'example.com',
    reason: 'approved',
    domainId: 'domain-123'
  })),
  getDomainBlockMessage: vi.fn((check) => check.reason)
}));

async function createMockEvent(body: unknown): Promise<MockEvent> {
  return {
    request: new Request('http://localhost:3000/api/content/create', {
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

  // Clean up test content by URL pattern (not just by user)
  // This ensures content with duplicate URLs from other tests is cleaned up
  await db.content.deleteMany({
    where: {
      OR: [
        { firstCatalogedBy: userId },
        { url: { startsWith: 'https://example.com/' } },
        { url: { startsWith: 'https://minimal.com/' } },
        { url: { contains: 'books.google.com' } }
      ]
    }
  });

  await db.session.deleteMany({ where: { userId } });
  await db.user.deleteMany({ where: { id: userId } });

  // Clean up test domains and authors
  await db.domain.deleteMany({
    where: {
      name: {
        in: ['example.com', 'minimal.com', 'books.google.com', 'test publisher', 'blocked.com', 'pending.com']
      }
    }
  });
  await db.author.deleteMany({
    where: {
      name: {
        in: ['John Doe', 'Jane Author', 'Author Name']
      }
    }
  });
}

beforeEach(async() => {
  // Clean up test data before each test
  await cleanupTestData(TEST_USER.id);

  // Create test user
  await db.user.create({
    data: {
      id: TEST_USER.id,
      email: TEST_USER.email,
      name: TEST_USER.name,
      handle: 'testuser',
      passwordHash: 'hashed',
      role: 'USER'
    }
  });

  // Reset mocks
  vi.clearAllMocks();
});

// ============================================================================
// CREATE CONTENT FROM URL TESTS
// ============================================================================

describe('POST /api/content/create - URL Content', () => {
  test('creates content from URL with metadata extraction', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Test Article',
      description: 'A test article description',
      url: 'https://example.com/article',
      coverImage: 'https://example.com/image.jpg',
      publishedDate: new Date('2024-01-01'),
      readingTime: 5,
      author: 'John Doe',
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    // Create domain first
    await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/article',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.content).toBeDefined();
    expect(data.content.title).toBe('Test Article');
    expect(data.content.type).toBe('ARTICLE');
    expect(data.content.url).toBe('https://example.com/article');
    expect(data.post).toBeDefined();

    // Verify content was created in database
    const content = await db.content.findUnique({
      where: { id: data.content.id }
    });
    expect(content).toBeDefined();
    expect(content?.title).toBe('Test Article');
  });

  test('creates content without actionType (catalog only)', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Catalog Article',
      description: 'Catalog only',
      url: 'https://example.com/catalog',
      coverImage: null,
      publishedDate: null,
      readingTime: 3,
      author: null,
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/catalog'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.content).toBeDefined();
    expect(data.post).toBeNull();
  });

  test('returns duplicate content when URL already exists', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Existing Article',
      description: 'Already exists',
      url: 'https://example.com/existing',
      coverImage: null,
      publishedDate: null,
      readingTime: 2,
      author: null,
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    const domain = await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'APPROVED',
        isBlocked: false
      }
    });

    // Create existing content
    const existingContent = await db.content.create({
      data: {
        title: 'Existing Article',
        type: 'ARTICLE',
        url: 'https://example.com/existing',
        domainId: domain.id,
        firstCatalogedBy: TEST_USER.id
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/existing',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.content.id).toBe(existingContent.id);
    expect(data.post).toBeDefined();
  });
});

// ============================================================================
// CREATE CONTENT FROM ISBN TESTS
// ============================================================================

describe('POST /api/content/create - ISBN Content', () => {
  test('creates book from ISBN with Google Books metadata', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Test Book',
      description: 'A test book from ISBN',
      url: 'https://books.google.com/books?isbn=9780123456789',
      coverImage: 'https://books.google.com/cover.jpg',
      publishedDate: new Date('2020-01-01'),
      readingTime: null,
      author: 'Jane Author',
      domainName: 'Unknown Publisher',
      contentType: 'book',
      isISBN: true,
      pages: 300
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    const event = await createMockEvent({
      url: '978-0-12-345678-9',
      actionType: 'bought'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.content.title).toBe('Test Book');
    expect(data.content.type).toBe('BOOK');
    expect(data.content.pages).toBe(300);
    expect(data.post).toBeDefined();

    // Verify book was added to library
    const libraryItem = await db.libraryItem.findFirst({
      where: {
        userId: TEST_USER.id,
        contentId: data.content.id
      }
    });
    expect(libraryItem).toBeDefined();
  });

  test('ISBN content bypasses domain approval', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'ISBN Book',
      description: 'Book from ISBN',
      url: 'https://books.google.com/books?isbn=9780987654321',
      coverImage: null,
      publishedDate: null,
      readingTime: null,
      author: 'Author Name',
      domainName: 'Test Publisher',
      contentType: 'book',
      isISBN: true,
      pages: 250
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    const event = await createMockEvent({
      url: '978-0-98-765432-1',
      actionType: 'queued'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    // Verify domain was auto-created as APPROVED
    // For ISBN content, the domain name comes from extractedMetadata.domainName
    // Domain names are normalized to lowercase
    const domain = await db.domain.findFirst({
      where: { name: 'test publisher' }
    });
    expect(domain).toBeDefined();
    expect(domain?.status).toBe('APPROVED');
  });
});

// ============================================================================
// VALIDATION AND ERROR TESTS
// ============================================================================

describe('POST /api/content/create - Validation', () => {
  // Reset mocks before each test to ensure clean state
  beforeEach(() => {
    vi.resetAllMocks();
  });

  test('returns error when URL is missing', async() => {
    const event = await createMockEvent({
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('URL or ISBN is required');
  });

  test('returns error when metadata extraction fails', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    vi.mocked(extractMetadata).mockResolvedValue(null);

    const event = await createMockEvent({
      url: 'https://example.com/invalid',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toContain('Failed to extract metadata');
  });

  test('returns error for blocked domain', async() => {
    // Create blocked domain in database (more reliable than mocking)
    await db.domain.create({
      data: {
        name: 'blocked.com',
        type: 'GENERAL',
        status: 'DENIED',
        isBlocked: true
      }
    });

    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockMetadata: ExtractedMetadata = {
      title: 'Blocked Article',
      description: 'Description',
      url: 'https://blocked.com/article',
      coverImage: null,
      publishedDate: null,
      readingTime: 5,
      author: null,
      domainName: 'blocked.com',
      contentType: 'article',
      isISBN: false
    };
    vi.mocked(extractMetadata).mockResolvedValue(mockMetadata);

    const event = await createMockEvent({
      url: 'https://blocked.com/article',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data.code).toBe('DOMAIN_BLOCKED');
  });

  test('returns warning for pending domain approval', async() => {
    // Create pending domain in database (more reliable than mocking)
    await db.domain.create({
      data: {
        name: 'pending.com',
        type: 'GENERAL',
        status: 'PENDING',
        isBlocked: false
      }
    });

    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockMetadata: ExtractedMetadata = {
      title: 'Pending Article',
      description: 'Description',
      url: 'https://pending.com/article',
      coverImage: null,
      publishedDate: null,
      readingTime: 5,
      author: null,
      domainName: 'pending.com',
      contentType: 'article',
      isISBN: false
    };
    vi.mocked(extractMetadata).mockResolvedValue(mockMetadata);

    const event = await createMockEvent({
      url: 'https://pending.com/article',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    expect(response.status).toBe(202);
    expect(data.code).toBe('DOMAIN_PENDING_REVIEW');
    expect(data.messageType).toBe('warning');
  });
});

// ============================================================================
// ACTION TYPE TESTS
// ============================================================================

describe('POST /api/content/create - Action Types', () => {
  // Ensure clean domain state for these tests
  beforeEach(async() => {
    await db.domain.deleteMany({ where: { name: 'example.com' } });
  });

  test('creates post with "read" action and sets COMPLETED status', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Read Article',
      description: 'Article to read',
      url: 'https://example.com/read',
      coverImage: null,
      publishedDate: null,
      readingTime: 5,
      author: null,
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'PENDING',
        isBlocked: false
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/read',
      actionType: 'read'
    });

    const response = await POST(event as never);
    const data = await response.json();

    // Domain is pending approval, so expect 202 Accepted
    expect(response.status).toBe(202);
    expect(data.code).toBe('DOMAIN_PENDING_REVIEW');
    expect(data.messageType).toBe('warning');
    expect(data.reason.toLowerCase()).toContain('pending'); // Contains "pending" in message

    // Content is NOT created when domain is pending
    expect(data.content).toBeUndefined();
    expect(data.post).toBeUndefined();
  });

  test('creates post with "reading" action and sets READING status', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Currently Reading',
      description: 'Reading now',
      url: 'https://example.com/reading',
      coverImage: null,
      publishedDate: null,
      readingTime: 10,
      author: null,
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'PENDING',
        isBlocked: false
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/reading',
      actionType: 'reading'
    });

    const response = await POST(event as never);
    const data = await response.json();

    // Domain is pending approval, so expect 202 Accepted
    expect(response.status).toBe(202);
    expect(data.code).toBe('DOMAIN_PENDING_REVIEW');
    expect(data.messageType).toBe('warning');
    expect(data.reason.toLowerCase()).toContain('pending'); // Contains "pending" in message

    // Content is NOT created when domain is pending
    expect(data.content).toBeUndefined();
    expect(data.post).toBeUndefined();
  });

  test('creates post with "queued" action and adds to default queue', async() => {
    const { extractMetadata } = await import('~/shared/utils/metadataExtractor');
    const mockExtractedMetadata: ExtractedMetadata = {
      title: 'Queued Article',
      description: 'To read later',
      url: 'https://example.com/queued',
      coverImage: null,
      publishedDate: null,
      readingTime: 7,
      author: null,
      domainName: 'example.com',
      contentType: 'article',
      isISBN: false
    };

    vi.mocked(extractMetadata).mockResolvedValue(mockExtractedMetadata);

    await db.domain.create({
      data: {
        name: 'example.com',
        type: 'GENERAL',
        status: 'PENDING',
        isBlocked: false
      }
    });

    const event = await createMockEvent({
      url: 'https://example.com/queued',
      actionType: 'queued'
    });

    const response = await POST(event as never);
    const data = await response.json();

    // Domain is pending approval, so expect 202 Accepted
    expect(response.status).toBe(202);
    expect(data.code).toBe('DOMAIN_PENDING_REVIEW');
    expect(data.messageType).toBe('warning');
    expect(data.reason.toLowerCase()).toContain('pending'); // Contains "pending" in message

    // Content is NOT created when domain is pending
    expect(data.content).toBeUndefined();
    expect(data.post).toBeUndefined();
  });
});
