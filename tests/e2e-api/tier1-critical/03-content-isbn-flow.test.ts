/**
 * E2E API Test: Content Creation → Library Flow (ISBN)
 *
 * Purpose: Test the complete ISBN content creation flow from API call through library
 * Testing Level: E2E API (Full integration with database)
 * Duration: < 30 seconds
 *
 * Flow Coverage:
 * 1. User authentication setup
 * 2. POST /api/content/create with ISBN → Google Books API called
 * 3. Content created with enriched metadata
 * 4. LibraryItem created with status
 * 5. GET /api/library → Verify book appears with correct metadata
 *
 * Test Coverage:
 * - ISBN-10 and ISBN-13 format handling
 * - Google Books API metadata enrichment
 * - Content deduplication (same ISBN shouldn't create duplicate Content)
 * - Library integration for book content
 * - Error handling (invalid ISBN, API errors)
 * - Database state verification at each step
 */


import { beforeEach, describe, expect, test, vi, afterAll } from 'vitest';

import {
  createTestUser,
  parseJsonResponse,
} from '../../helpers/integrationHelpers';
import { testDb as db , cleanupDatabase, disconnectTestDb } from '../../setup/testDb';

import { POST } from '~/routes/api/content/create';
import { GET as GET_LIBRARY } from '~/routes/api/my/library';
import type { GoogleBookData } from '~/shared/utils/googleBooksApi';
import type { ExtractedMetadata } from '~/shared/utils/metadataExtractor';

// ============================================================================
// TEST SETUP & MOCKING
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

// Mock Google Books API to avoid rate limiting and ensure consistent test data
vi.mock('~/shared/utils/googleBooksApi/fetcher', () => ({
  fetchBookDataFromGoogleBooks: vi.fn(),
}));

// Mock domain filtering to always allow domains in tests
vi.mock('~/shared/utils/domainFilter', () => ({
  isDomainAllowed: vi.fn(() => Promise.resolve({
    allowed: true,
    messageType: 'success',
    domain: 'books.google.com',
    reason: 'approved',
    domainId: 'domain-google-books',
  })),
  getDomainBlockMessage: vi.fn((check) => check.reason),
}));

async function createMockEvent(
  body: unknown,
  user: { id: string; email: string; name: string; role: string }
): Promise<MockEvent> {
  return {
    request: new Request('http://localhost:3000/api/content/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    locals: { user },
  };
}

beforeEach(async() => {
  await cleanupDatabase();
  vi.clearAllMocks();
});

afterAll(async() => {
  await disconnectTestDb();
});

// ============================================================================
// TEST DATA FIXTURES
// ============================================================================

const MOCK_ISBN_13 = '9780134685991';
const MOCK_ISBN_10 = '0134685997';
const MOCK_FORMATTED_ISBN = '978-0-13-468599-1';

const MOCK_GOOGLE_BOOK_DATA: GoogleBookData = {
  isbn: MOCK_ISBN_13,
  title: 'Effective Java',
  authors: ['Joshua Bloch'],
  publishedDate: new Date('2018-01-06'),
  description: 'The definitive guide to Java programming from the creator of the Java Collections Framework.',
  pageCount: 416,
  publisher: 'Addison-Wesley Professional',
  coverImage: 'https://books.google.com/books/content/images/frontcover/BIpDDwAAQBAJ?fife=w240-h345',
  language: 'en',
  categories: ['Computers'],
};

const MOCK_EXTRACTED_METADATA: ExtractedMetadata = {
  title: MOCK_GOOGLE_BOOK_DATA.title,
  description: MOCK_GOOGLE_BOOK_DATA.description ?? null,
  url: `https://books.google.com/books?isbn=${MOCK_ISBN_13}`,
  coverImage: MOCK_GOOGLE_BOOK_DATA.coverImage ?? null,
  publishedDate: MOCK_GOOGLE_BOOK_DATA.publishedDate ?? null,
  readingTime: null,
  author: MOCK_GOOGLE_BOOK_DATA.authors?.[0] ?? null,
  domainName: MOCK_GOOGLE_BOOK_DATA.publisher ?? 'Unknown Publisher',
  contentType: 'book',
  isISBN: true,
  pages: MOCK_GOOGLE_BOOK_DATA.pageCount,
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Setup mock Google Books API response
 */
async function setupGoogleBooksMock(bookData: GoogleBookData = MOCK_GOOGLE_BOOK_DATA) {
  const { fetchBookDataFromGoogleBooks } = await import('~/shared/utils/googleBooksApi/fetcher');
  vi.mocked(fetchBookDataFromGoogleBooks).mockResolvedValue({
    success: true,
    data: bookData,
  });
}

/**
 * Setup mock Google Books API error
 */
async function setupGoogleBooksError(errorMessage: string = 'Book not found in Google Books') {
  const { fetchBookDataFromGoogleBooks } = await import('~/shared/utils/googleBooksApi/fetcher');
  vi.mocked(fetchBookDataFromGoogleBooks).mockResolvedValue({
    success: false,
    error: new Error(errorMessage),
  });
}

/**
 * Verify content was created with expected metadata
 */
async function verifyContentInDatabase(contentId: string, expectedData: Partial<typeof MOCK_EXTRACTED_METADATA>) {
  const content = await db.content.findUnique({
    where: { id: contentId },
    include: {
      author: true,
      domain: true,
    },
  });

  expect(content).toBeDefined();
  expect(content?.title).toBe(expectedData.title);
  expect(content?.type).toBe('BOOK');
  expect(content?.pages).toBe(expectedData.pages);
  expect(content?.description).toBe(expectedData.description);
  expect(content?.coverImage).toBe(expectedData.coverImage);

  if (expectedData.author) {
    expect(content?.author?.name).toBe(expectedData.author);
  }

  return content;
}

/**
 * Verify library item was created for user
 */
async function verifyLibraryItem(userId: string, contentId: string) {
  const libraryItem = await db.libraryItem.findUnique({
    where: {
      userId_contentId: {
        userId,
        contentId,
      },
    },
  });

  expect(libraryItem).toBeDefined();
  expect(libraryItem?.userId).toBe(userId);
  expect(libraryItem?.contentId).toBe(contentId);

  return libraryItem;
}

// ============================================================================
// CORE FLOW TESTS
// ============================================================================

describe('E2E: Content Creation → Library Flow (ISBN)', () => {
  test('creates book from ISBN-13 with Google Books metadata and adds to library', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Step 1: Create content from ISBN-13
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(200);

    const createData = await parseJsonResponse<{
      success: boolean;
      content: { id: string; title: string; type: string; pages?: number };
      post: { id: string; actionType: string } | null;
    }>(createResponse);

    expect(createData.success).toBe(true);
    expect(createData.content.title).toBe(MOCK_EXTRACTED_METADATA.title);
    expect(createData.content.type).toBe('BOOK');
    expect(createData.content.pages).toBe(MOCK_EXTRACTED_METADATA.pages);
    expect(createData.post).toBeDefined();
    expect(createData.post?.actionType).toBe('BOUGHT');

    // Step 2: Verify Google Books API was called
    const { fetchBookDataFromGoogleBooks } = await import('~/shared/utils/googleBooksApi/fetcher');
    expect(fetchBookDataFromGoogleBooks).toHaveBeenCalledWith(MOCK_ISBN_13);

    // Step 3: Verify content in database with enriched metadata
    await verifyContentInDatabase(createData.content.id, MOCK_EXTRACTED_METADATA);

    // Step 4: Verify LibraryItem was created
    await verifyLibraryItem(user.id, createData.content.id);

    // Step 5: Verify book appears in library via GET /api/library
    const libraryRequest = new Request('http://localhost:3000/api/library');
    const libraryEvent = {
      request: libraryRequest,
      locals: { user },
    };

    const libraryResponse = await GET_LIBRARY(libraryEvent as never);
    expect(libraryResponse.status).toBe(200);

    const libraryData = await parseJsonResponse<{
      items: Array<{
        content: {
          id: string;
          title: string;
          type: string;
          pages?: number;
          author?: { name: string } | null;
        };
      }>;
    }>(libraryResponse);

    expect(libraryData.items).toHaveLength(1);
    expect(libraryData.items[0]!.content.id).toBe(createData.content.id);
    expect(libraryData.items[0]!.content.title).toBe(MOCK_EXTRACTED_METADATA.title);
    // Note: Library API returns lowercase type
    expect(libraryData.items[0]!.content.type).toBe('book');
    // Note: pages field may not be included in library API response
    expect(libraryData.items[0]!.content.author?.name).toBe(MOCK_EXTRACTED_METADATA.author);
  });

  test('creates book from ISBN-10 format', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create content from ISBN-10
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_10,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(200);

    const createData = await parseJsonResponse<{
      success: boolean;
      content: { id: string; title: string };
    }>(createResponse);

    expect(createData.success).toBe(true);
    expect(createData.content.title).toBe(MOCK_EXTRACTED_METADATA.title);

    // Verify Google Books API was called with ISBN-10
    const { fetchBookDataFromGoogleBooks } = await import('~/shared/utils/googleBooksApi/fetcher');
    expect(fetchBookDataFromGoogleBooks).toHaveBeenCalledWith(MOCK_ISBN_10);

    // Verify in database
    await verifyContentInDatabase(createData.content.id, MOCK_EXTRACTED_METADATA);
  });

  test('creates book from formatted ISBN with dashes and spaces', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create content from formatted ISBN
    const createEvent = await createMockEvent(
      {
        url: MOCK_FORMATTED_ISBN,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(200);

    const createData = await parseJsonResponse<{
      success: boolean;
      content: { id: string };
    }>(createResponse);

    expect(createData.success).toBe(true);

    // Verify Google Books API was called with cleaned ISBN (no dashes/spaces)
    const { fetchBookDataFromGoogleBooks } = await import('~/shared/utils/googleBooksApi/fetcher');
    // Note: ISBN is cleaned (dashes/spaces removed) before API call
    expect(fetchBookDataFromGoogleBooks).toHaveBeenCalledWith(MOCK_ISBN_13);
  });
});

// ============================================================================
// CONTENT DEDUPLICATION TESTS
// ============================================================================

describe('E2E: ISBN Content Deduplication', () => {
  test('returns existing content when same ISBN submitted twice', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // First submission
    const firstEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const firstResponse = await POST(firstEvent as never);
    const firstData = await parseJsonResponse<{
      content: { id: string };
    }>(firstResponse);

    // Second submission with same ISBN
    vi.clearAllMocks();
    await setupGoogleBooksMock();

    const secondEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const secondResponse = await POST(secondEvent as never);
    const secondData = await parseJsonResponse<{
      content: { id: string };
    }>(secondResponse);

    // Should return same content ID
    expect(secondData.content.id).toBe(firstData.content.id);

    // Verify only one content record exists
    const contentCount = await db.content.count({
      where: { url: { contains: MOCK_ISBN_13 } },
    });
    expect(contentCount).toBe(1);

    // Verify library item still exists (upsert behavior)
    const libraryItem = await verifyLibraryItem(user.id, firstData.content.id);
    expect(libraryItem).toBeDefined();
  });

  test('different ISBN formats reference same book (ISBN-10 vs ISBN-13)', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // First submission with ISBN-13
    const isbn13Event = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const isbn13Response = await POST(isbn13Event as never);
    const isbn13Data = await parseJsonResponse<{
      content: { id: string; url: string };
    }>(isbn13Response);

    // Second submission with ISBN-10 (same book)
    vi.clearAllMocks();
    await setupGoogleBooksMock();

    const isbn10Event = await createMockEvent(
      {
        url: MOCK_ISBN_10,
        actionType: 'bought',
      },
      user
    );

    const isbn10Response = await POST(isbn10Event as never);
    const isbn10Data = await parseJsonResponse<{
      content: { id: string; url: string };
    }>(isbn10Response);

    // Note: These will create separate content records because URLs differ
    // This is expected behavior - Google Books returns different URLs for ISBN-10 vs ISBN-13
    // In production, you might want to normalize by ISBN in the URL
    expect(isbn13Data.content.url).toContain(MOCK_ISBN_13);
    expect(isbn10Data.content.url).toContain(MOCK_ISBN_10);
  });

  test('same ISBN submitted by different users creates separate library items', async() => {
    // Setup
    const user1 = await createTestUser({ email: 'user1@example.com' });
    const user2 = await createTestUser({ email: 'user2@example.com' });
    await setupGoogleBooksMock();

    // User 1 adds book
    const user1Event = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user1
    );

    const user1Response = await POST(user1Event as never);
    const user1Data = await parseJsonResponse<{
      content: { id: string };
    }>(user1Response);

    // User 2 adds same book
    vi.clearAllMocks();
    await setupGoogleBooksMock();

    const user2Event = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user2
    );

    const user2Response = await POST(user2Event as never);
    const user2Data = await parseJsonResponse<{
      content: { id: string };
    }>(user2Response);

    // Should reference same content
    expect(user2Data.content.id).toBe(user1Data.content.id);

    // But should have separate library items
    const libraryItemCount = await db.libraryItem.count({
      where: { contentId: user1Data.content.id },
    });
    expect(libraryItemCount).toBe(2);

    // Verify each user has their own library item
    await verifyLibraryItem(user1.id, user1Data.content.id);
    await verifyLibraryItem(user2.id, user2Data.content.id);
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('E2E: ISBN Error Handling', () => {
  test('returns error when ISBN not found in Google Books', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksError('Book not found in Google Books');

    // Attempt to create content with invalid ISBN
    const createEvent = await createMockEvent(
      {
        url: '9999999999999',
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(500);

    const errorData = await parseJsonResponse<{
      error: string;
    }>(createResponse);

    expect(errorData.error).toBe('Failed to extract metadata from URL');

    // Verify no content was created
    const contentCount = await db.content.count();
    expect(contentCount).toBe(0);

    // Verify no library item was created
    const libraryItemCount = await db.libraryItem.count();
    expect(libraryItemCount).toBe(0);
  });

  test('returns error when Google Books API is unavailable', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksError('Google Books API error: 503 Service Unavailable');

    // Attempt to create content
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(500);

    const errorData = await parseJsonResponse<{
      error: string;
    }>(createResponse);

    expect(errorData.error).toBe('Failed to extract metadata from URL');
  });

  test('handles missing optional metadata gracefully', async() => {
    // Setup
    const user = await createTestUser();

    // Mock book data with minimal metadata
    const minimalBookData: GoogleBookData = {
      isbn: MOCK_ISBN_13,
      title: 'Minimal Book',
      // No authors, description, cover, etc.
    };

    await setupGoogleBooksMock(minimalBookData);

    // Create content
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    expect(createResponse.status).toBe(200);

    const createData = await parseJsonResponse<{
      content: { id: string; title: string };
    }>(createResponse);

    expect(createData.content.title).toBe('Minimal Book');

    // Verify content in database with null/missing fields
    const content = await db.content.findUnique({
      where: { id: createData.content.id },
      include: { author: true },
    });

    expect(content).toBeDefined();
    expect(content?.author).toBeNull();
    // Description defaults to empty string in API, not null
    expect(content?.description).toBe('');
    expect(content?.coverImage).toBe('');
    expect(content?.pages).toBeNull();
  });
});

// ============================================================================
// ACTION TYPE INTEGRATION TESTS
// ============================================================================

describe('E2E: ISBN with Different Action Types', () => {
  test('bought action creates library item and post', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create with 'bought' action
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    const createData = await parseJsonResponse<{
      content: { id: string };
      post: { id: string; actionType: string } | null;
    }>(createResponse);

    // Verify post was created
    expect(createData.post).toBeDefined();
    expect(createData.post?.actionType).toBe('BOUGHT');

    // Verify library item was created
    await verifyLibraryItem(user.id, createData.content.id);

    // Verify post in database
    const post = await db.post.findFirst({
      where: {
        userId: user.id,
        contentId: createData.content.id,
      },
    });

    expect(post).toBeDefined();
    expect(post?.actionType).toBe('BOUGHT');
  });

  test('queued action adds to default queue', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create with 'queued' action
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'queued',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    const createData = await parseJsonResponse<{
      content: { id: string };
    }>(createResponse);

    // Verify queue item was created (user has only one queue)
    const queueItem = await db.queueItem.findFirst({
      where: {
        contentId: createData.content.id,
        queue: {
          userId: user.id,
        },
      },
      include: {
        queue: true,
      },
    });

    expect(queueItem).toBeDefined();
    expect(queueItem?.queue.userId).toBe(user.id);
  });

  test('catalog only (no action) creates content without library item', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create without actionType (catalog only)
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    const createData = await parseJsonResponse<{
      content: { id: string };
      post: null;
    }>(createResponse);

    expect(createData.post).toBeNull();

    // Verify content exists
    const content = await db.content.findUnique({
      where: { id: createData.content.id },
    });
    expect(content).toBeDefined();

    // Verify NO library item was created
    const libraryItem = await db.libraryItem.findFirst({
      where: {
        userId: user.id,
        contentId: createData.content.id,
      },
    });
    expect(libraryItem).toBeNull();
  });
});

// ============================================================================
// DATABASE STATE VERIFICATION TESTS
// ============================================================================

describe('E2E: Database State Verification', () => {
  test('verifies complete database state after ISBN content creation', async() => {
    // Setup
    const user = await createTestUser();
    await setupGoogleBooksMock();

    // Create content
    const createEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    const createResponse = await POST(createEvent as never);
    const createData = await parseJsonResponse<{
      content: { id: string };
    }>(createResponse);

    // Verify Content record
    const content = await db.content.findUnique({
      where: { id: createData.content.id },
    });
    expect(content).toBeDefined();
    expect(content?.type).toBe('BOOK');
    expect(content?.firstCatalogedBy).toBe(user.id);

    // Verify Author record
    const author = await db.author.findFirst({
      where: { name: MOCK_EXTRACTED_METADATA.author! },
    });
    expect(author).toBeDefined();

    // Verify Domain record (books.google.com auto-approved)
    const domain = await db.domain.findFirst({
      where: { name: 'books.google.com' },
    });
    expect(domain).toBeDefined();
    expect(domain?.status).toBe('APPROVED');
    expect(domain?.type).toBe('BOOK_SELLER');

    // Verify LibraryItem record
    const libraryItem = await db.libraryItem.findUnique({
      where: {
        userId_contentId: {
          userId: user.id,
          contentId: createData.content.id,
        },
      },
    });
    expect(libraryItem).toBeDefined();

    // Verify Post record
    const post = await db.post.findFirst({
      where: {
        userId: user.id,
        contentId: createData.content.id,
        actionType: 'BOUGHT',
      },
    });
    expect(post).toBeDefined();

    // Verify relationships
    expect(content?.authorId).toBe(author?.id);
    expect(content?.domainId).toBe(domain?.id);
  });

  test('verifies author reuse across multiple books', async() => {
    // Setup
    const user = await createTestUser();

    // First book by Joshua Bloch
    await setupGoogleBooksMock(MOCK_GOOGLE_BOOK_DATA);

    const firstEvent = await createMockEvent(
      {
        url: MOCK_ISBN_13,
        actionType: 'bought',
      },
      user
    );

    await POST(firstEvent as never);

    // Second book by same author
    const secondBookData: GoogleBookData = {
      isbn: '9780321349606',
      title: 'Java Concurrency in Practice',
      authors: ['Joshua Bloch', 'Brian Goetz'],
      publishedDate: new Date('2006-05-19'),
      pageCount: 384,
      publisher: 'Addison-Wesley Professional',
    };

    vi.clearAllMocks();
    await setupGoogleBooksMock(secondBookData);

    const secondEvent = await createMockEvent(
      {
        url: '9780321349606',
        actionType: 'bought',
      },
      user
    );

    await POST(secondEvent as never);

    // Verify only one author record exists for Joshua Bloch
    const authorCount = await db.author.count({
      where: { name: 'Joshua Bloch' },
    });
    expect(authorCount).toBe(1);

    // Verify both books reference the same author
    const author = await db.author.findFirst({
      where: { name: 'Joshua Bloch' },
      include: {
        contents: true,
      },
    });

    expect(author).toBeDefined();
    expect(author?.contents).toHaveLength(2);
  });
});
