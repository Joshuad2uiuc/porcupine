/**
 * Test data seeding helpers for E2E tests
 *
 * These helpers prepopulate content, posts, and library items
 * to make tests faster and more reliable by bypassing UI workflows.
 */

import type { Page } from '@playwright/test';

/**
 * Content data structure for seeding
 */
export interface SeedContentData {
  id: string;
  title: string;
  author?: string;
  type?: string;
  url?: string;
  description?: string;
  pages?: number;
}

/**
 * Library item data structure for seeding
 * Note: LibraryItem only has userId and contentId - no status/notes/rating
 * Reading status is tracked separately in UserContentStatus
 */
export interface SeedLibraryItemData {
  contentId: string;
}

/**
 * Post data structure for seeding
 * Note: Post model only has userId, contentId, actionType - no text field
 */
export interface SeedPostData {
  contentId: string;
  actionType: string;
}

/**
 * Create content directly via the test setup API
 * Returns the created content ID
 *
 * @param page - Playwright page object
 * @param contentData - Content data to seed
 * @param testId - Optional test ID for fingerprinting (e.g., 'w0_1732742891234_abc123')
 */
export async function seedContentViaAPI(
  page: Page,
  contentData: {
    title: string;
    author?: string;
    type?: string;
    url?: string;
    description?: string;
    pages?: number;
  },
  testId?: string
): Promise<SeedContentData> {
  // Add test ID suffix to title if provided for better isolation
  const title = testId ?
    `${contentData.title}_${testId}` :
    `${contentData.title}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const response = await page.request.post('/api/test/seed-content', {
    data: { ...contentData, title },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to seed content: ${response.status()} - ${errorText}`);
  }

  const data = await response.json();
  return {
    id: data.content.id,
    title: data.content.title,
    author: data.content.author?.name ?? contentData.author,
    type: data.content.type,
    url: data.content.url,
    description: data.content.description,
    pages: data.content.pages,
  };
}

/**
 * Add content to user's library via API
 * Note: LibraryItem model only has userId and contentId (no status/notes/rating)
 * Status tracking is done via UserContentStatus model
 */
export async function seedLibraryItemViaAPI(
  page: Page,
  contentId: string
): Promise<{ id: string; contentId: string }> {
  const response = await page.request.post('/api/test/seed-library-item', {
    data: {
      contentId,
    },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to seed library item: ${response.status()} - ${errorText}`);
  }

  const data = await response.json();
  return {
    id: data.libraryItem.id,
    contentId: data.libraryItem.contentId,
  };
}

/**
 * Create a content post for the user via API
 * Note: Post model only has userId, contentId, actionType - no text field
 */
export async function seedPostViaAPI(
  page: Page,
  contentId: string,
  actionType: string = 'READ'
): Promise<{ id: string; contentId: string; actionType: string }> {
  const response = await page.request.post('/api/test/seed-post', {
    data: {
      contentId,
      actionType,
    },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to seed post: ${response.status()} - ${errorText}`);
  }

  const data = await response.json();
  return {
    id: data.post.id,
    contentId: data.post.contentId ?? data.post.content?.id,
    actionType: data.post.actionType,
  };
}

/**
 * Seed multiple books in the library with different statuses
 * Returns an array of content/library item pairs
 *
 * @param page - Playwright page object
 * @param count - Number of books to seed
 * @param options - Additional options (withPosts, testId)
 */
export async function seedMultipleBooksViaAPI(
  page: Page,
  count: number = 3,
  options: {
    withPosts?: boolean;
    testId?: string;
  } = {}
): Promise<
  Array<{
    content: SeedContentData;
    libraryItem: { id: string; contentId: string };
    post?: { id: string; contentId: string; actionType: string };
  }>
> {
  const results = [];
  const bookData = [
    { title: 'Test Book One', author: 'Author One', pages: 250 },
    { title: 'Test Book Two', author: 'Author Two', pages: 320 },
    { title: 'Test Book Three', author: 'Author Three', pages: 180 },
    { title: 'Test Book Four', author: 'Author Four', pages: 400 },
    { title: 'Test Book Five', author: 'Author Five', pages: 275 },
  ];

  for (let i = 0; i < count; i++) {
    const bookInfo = bookData[i % bookData.length];
    if (!bookInfo) {continue;}

    const baseTitle = i >= bookData.length ? `${bookInfo.title} ${Math.floor(i / bookData.length) + 1}` : bookInfo.title;

    // Use testId if provided, otherwise fall back to timestamp+random
    const content = await seedContentViaAPI(
      page,
      {
        title: baseTitle,
        author: bookInfo.author,
        type: 'BOOK',
        pages: bookInfo.pages,
      },
      options.testId
    );

    const libraryItem = await seedLibraryItemViaAPI(page, content.id);

    const result: {
      content: SeedContentData;
      libraryItem: { id: string; contentId: string };
      post?: { id: string; contentId: string; actionType: string };
    } = {
      content,
      libraryItem,
    };

    // Optionally create posts
    if (options.withPosts) {
      result.post = await seedPostViaAPI(page, content.id, 'READ');
    }

    results.push(result);
  }

  return results;
}

/**
 * Seed a single book with a post in the user's feed
 * This is useful for testing "add to library from feed" scenarios
 *
 * @param page - Playwright page object
 * @param options - Book and post options including testId for fingerprinting
 */
export async function seedBookWithPostViaAPI(
  page: Page,
  options: {
    title?: string;
    author?: string;
    pages?: number;
    actionType?: string;
    inLibrary?: boolean;
    testId?: string;
  } = {}
): Promise<{
  content: SeedContentData;
  post: { id: string; contentId: string; actionType: string };
  libraryItem?: { id: string; contentId: string };
}> {
  const content = await seedContentViaAPI(
    page,
    {
      title: options.title ?? 'Feed Book',
      author: options.author ?? 'Feed Author',
      type: 'BOOK',
      pages: options.pages ?? 300,
    },
    options.testId
  );

  const post = await seedPostViaAPI(page, content.id, options.actionType ?? 'BOUGHT');

  const result: {
    content: SeedContentData;
    post: { id: string; contentId: string; actionType: string };
    libraryItem?: { id: string; contentId: string };
  } = {
    content,
    post,
  };

  // Optionally add to library
  if (options.inLibrary) {
    result.libraryItem = await seedLibraryItemViaAPI(page, content.id);
  }

  return result;
}

/**
 * Seed content that is NOT in the user's library
 * Creates a post so it appears in the feed but user hasn't added to library
 *
 * @param page - Playwright page object
 * @param options - Content and post options including testId for fingerprinting
 */
export async function seedContentPostNotInLibraryViaAPI(
  page: Page,
  options: {
    title?: string;
    author?: string;
    pages?: number;
    actionType?: string;
    testId?: string;
  } = {}
): Promise<{
  content: SeedContentData;
  post: { id: string; contentId: string; actionType: string };
}> {
  const content = await seedContentViaAPI(
    page,
    {
      title: options.title ?? 'Not In Library Book',
      author: options.author ?? 'External Author',
      type: 'BOOK',
      pages: options.pages ?? 350,
    },
    options.testId
  );

  const post = await seedPostViaAPI(page, content.id, options.actionType ?? 'BOUGHT');

  return { content, post };
}

/**
 * Clear all test data for the current user
 * Useful for cleaning up after tests
 */
export async function clearUserTestDataViaAPI(page: Page): Promise<void> {
  const response = await page.request.delete('/api/test/clear-user-data');

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to clear test data: ${response.status()} - ${errorText}`);
  }
}

/**
 * Get the current user's library items via API
 * More reliable than UI-based count
 */
export async function getLibraryItemCountViaAPI(page: Page): Promise<number> {
  const response = await page.request.get('/api/my/library');

  if (!response.ok()) {
    return 0;
  }

  const data = await response.json();
  return (data.items ?? data ?? []).length;
}

/**
 * Verify content is in library via API
 */
export async function isContentInLibraryViaAPI(page: Page, contentId: string): Promise<boolean> {
  const response = await page.request.get('/api/my/library');

  if (!response.ok()) {
    return false;
  }

  const data = await response.json();
  const items = data.items ?? data ?? [];


  return items.some((item: any) => (item.contentId === contentId) || (item.content?.id === contentId));
}
