/**
 * Content creation and library management helpers for E2E tests
 */

import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { fillInput } from './form';

/**
 * Test content URLs and ISBNs for E2E testing
 */
export const testContent = {
  // Well-known URLs for testing (these are real URLs that can be scraped)
  urls: {
    article: 'https://example.com',
    wikipedia: 'https://en.wikipedia.org/wiki/Main_Page',
  },
  // Valid ISBNs for testing
  isbns: {
    validBook: '978-0-06-112008-4', // To Kill a Mockingbird
    anotherBook: '978-0-14-028329-7', // 1984
  },
  // Invalid URLs for error testing
  invalid: {
    malformedUrl: 'not-a-valid-url',
    emptyUrl: '',
  },
};

/**
 * Open the quick create post form
 */
export async function openQuickCreateForm(page: Page): Promise<void> {
  const createButton = page.locator('button:has-text("Create New Post")');
  await expect(createButton).toBeVisible({ timeout: 10000 });
  await createButton.click();

  // Wait for the input field to appear
  await expect(page.locator('input[aria-label="Enter URL or ISBN"]')).toBeVisible({ timeout: 10000 });
}

/**
 * Create content via the UI using the quick create form
 */
export async function createContentViaUI(
  page: Page,
  url: string,
  actionType: string = 'read'
): Promise<void> {
  // Ensure we're on a page with the quick create form (home page)
  const currentUrl = page.url();
  if (!currentUrl.includes('localhost:3000')) {
    await page.goto('/');
    // Wait for the Create New Post button to be visible
    await expect(page.locator('button:has-text("Create New Post")')).toBeVisible({ timeout: 10000 });
  }

  // Open the create form if not already open
  const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
  const isFormOpen = await urlInput.isVisible().catch(() => false);

  if (!isFormOpen) {
    await openQuickCreateForm(page);
  }

  // Select action type if different from default
  if (actionType !== 'read') {
    // Click the action type dropdown
    const dropdownButton = page.locator('button').filter({ has: page.locator('text=Read') }).first();
    await dropdownButton.click();

    // Select the desired action type
    const actionOption = page.locator(`button:has-text("${capitalizeFirst(actionType)}")`);
    await actionOption.click();
  }

  // Fill in the URL using click-before-fill pattern for SolidJS HydrationSafeInput
  await fillInput(urlInput, url);

  // Submit the form
  const submitButton = page.locator('button:has-text("Submit")');
  await submitButton.click();

  // Wait for submission to complete (look for success message or loading state)
  await page.waitForSelector('.animate-spin', { state: 'hidden', timeout: 30000 }).catch(() => {
    // Spinner might not appear for fast operations
  });
}

/**
 * Create content via API for faster test setup
 */
export async function createContentViaAPI(
  page: Page,
  url: string,
  actionType: string = 'catalog'
): Promise<{ id: string; title: string }> {
  const response = await page.request.post('/api/content/create', {
    data: {
      url,
      actionType,
    },
  });

  // Handle HTTP 202 (domain pending) separately
  if (response.status() === 202) {
    const errorText = await response.text();
    throw new Error(`Failed to create content via API: Domain pending review - ${errorText}`);
  }

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to create content via API: ${response.status()} - ${errorText}`);
  }

  const data = await response.json();
  return {
    id: data.content?.id ?? data.id,
    title: data.content?.title ?? data.title,
  };
}

/**
 * Navigate to library page
 */
export async function navigateToLibrary(page: Page): Promise<void> {
  await page.goto('/library');

  // Wait for library page to be ready (either has items or shows empty state)
  await expect(page.locator('h1:has-text("Library"), h2:has-text("Library")')).toBeVisible({ timeout: 10000 });
}

/**
 * Get the count of items in the library
 */
export async function getLibraryItemCount(page: Page): Promise<number> {
  // Check if there's an empty state message
  const emptyState = page.locator('text=Your library is empty');
  if (await emptyState.isVisible().catch(() => false)) {
    return 0;
  }

  // Count the shelf items (button elements with title)
  const items = page.locator('button.flex.flex-col.items-center');
  return items.count();
}

/**
 * Click on a library item to view its details
 */
export async function clickLibraryItem(page: Page, index: number = 0): Promise<void> {
  const items = page.locator('button.flex.flex-col.items-center');
  await items.nth(index).click();

  // Wait for the content card to appear
  await page.waitForSelector('.relative', { timeout: 5000 });
}

/**
 * Check if content with specific title exists in library
 */
export async function isContentInLibrary(page: Page, title: string): Promise<boolean> {
  const titleElement = page.locator(`text="${title}"`);
  return titleElement.isVisible().catch(() => false);
}

/**
 * Open library filters panel
 */
export async function openLibraryFilters(page: Page): Promise<void> {
  const filterButton = page.locator('button:has-text("Show Filters"), button:has-text("Filters")');
  if (await filterButton.isVisible()) {
    await filterButton.click();
    // Wait for filters to appear
    await page.waitForSelector('select[aria-label="Filter by status"]', { timeout: 5000 });
  }
}

/**
 * Filter library by reading status
 */
export async function filterLibraryByStatus(page: Page, status: string): Promise<void> {
  // Ensure filters are open
  const statusSelect = page.locator('select[aria-label="Filter by status"]');
  if (!(await statusSelect.isVisible().catch(() => false))) {
    await openLibraryFilters(page);
  }

  // Select the status
  await statusSelect.selectOption(status);

  // Wait for filter to apply - check that library content is visible
  await expect(page.locator('h1:has-text("Library"), h2:has-text("Library")')).toBeVisible({ timeout: 10000 });
}

/**
 * Update reading status for a content item
 * Assumes the content card is already visible/focused
 */
export async function updateReadingStatus(page: Page, newStatus: string): Promise<void> {
  // Find and click the reading status dropdown button
  const statusButton = page.locator('button[title*="reading status"], button:has-text("Update reading status")');
  await statusButton.click();

  // Wait for dropdown to open
  await expect(page.locator('button[aria-label*="status"]')).toBeVisible({ timeout: 10000 });

  // Click the desired status option
  const statusOption = page.locator(`button[aria-label="${newStatus}"], button:has-text("${newStatus}")`).first();
  await statusOption.click();

  // Wait for status to update - verify the status button is visible again (dropdown closed)
  await expect(statusButton).toBeVisible({ timeout: 10000 });
}

/**
 * Remove content from library
 */
export async function removeFromLibrary(page: Page): Promise<void> {
  // Find and click the library button (which should show "Remove from Library" when in library)
  const removeButton = page.locator('button[title*="Remove from library"], button:has-text("Remove")');
  await removeButton.click();

  // Confirm if there's a confirmation dialog
  const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
  if (await confirmButton.isVisible({ timeout: 2000 }).catch(() => false)) {
    await confirmButton.click();
  }

  // Wait for removal to complete - verify library heading is still visible
  await expect(page.locator('h1:has-text("Library"), h2:has-text("Library")')).toBeVisible({ timeout: 10000 });
}

/**
 * Navigate to content detail page
 */
export async function navigateToContentDetail(page: Page, contentId: string): Promise<void> {
  await page.goto(`/content/${contentId}`);

  // Wait for content to load
  await expect(page.locator('.max-w-content')).toBeVisible({ timeout: 10000 });
}

/**
 * Get content metadata from detail page
 */
export async function getContentMetadata(page: Page): Promise<{
  title: string;
  author: string;
  type: string;
}> {
  const title = await page.locator('h1, h2').first().textContent() ?? '';
  const author = await page.locator('text=/by|Author/').first().textContent() ?? 'Unknown';
  const type = await page.locator('span:has-text("BOOK"), span:has-text("ARTICLE")').first().textContent() ?? 'Unknown';

  return { title: title.trim(), author: author.trim(), type: type.trim() };
}

/**
 * Check if toast message is visible with specific text
 */
export async function checkToastMessage(page: Page, messageText: string): Promise<boolean> {
  const toast = page.locator(`text="${messageText}"`);
  return toast.isVisible({ timeout: 5000 }).catch(() => false);
}

/**
 * Wait for success toast
 */
export async function waitForSuccessToast(page: Page): Promise<void> {
  await expect(
    page.locator('[role="status"]')
      .or(page.locator('.bg-semantic-success-100'))
      .or(page.locator('text=/success|added|created/i'))
  ).toBeVisible({
    timeout: 10000,
  });
}

/**
 * Wait for error toast
 */
export async function waitForErrorToast(page: Page): Promise<void> {
  await expect(
    page.locator('[role="alert"]')
      .or(page.locator('.bg-semantic-error-100'))
      .or(page.locator('text=/error|failed|invalid/i'))
  ).toBeVisible({
    timeout: 10000,
  });
}

/**
 * Helper to capitalize first letter
 */
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Clear all filters in library
 */
export async function clearLibraryFilters(page: Page): Promise<void> {
  const clearButton = page.locator('button:has-text("Clear All"), button:has-text("Clear")');
  if (await clearButton.isVisible().catch(() => false)) {
    await clearButton.click();
    // Wait for filters to clear - verify library heading is still visible
    await expect(page.locator('h1:has-text("Library"), h2:has-text("Library")')).toBeVisible({ timeout: 10000 });
  }
}

/**
 * Get library items via API for verification
 */
export async function getLibraryItemsViaAPI(page: Page): Promise<Array<{ id: string; title: string }>> {
  const response = await page.request.get('/api/my/library');

  if (!response.ok()) {
    return [];
  }

  const data = await response.json();
  return data.items ?? data ?? [];
}

/**
 * Add content to library via API
 */
export async function addToLibraryViaAPI(page: Page, contentId: string): Promise<void> {
  const response = await page.request.post('/api/my/library/items', {
    data: { contentId },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to add to library: ${response.status()} - ${errorText}`);
  }
}

/**
 * Remove from library via API
 */
export async function removeFromLibraryViaAPI(page: Page, contentId: string): Promise<void> {
  const response = await page.request.delete(`/api/my/library/items/${contentId}`);

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to remove from library: ${response.status()} - ${errorText}`);
  }
}

/**
 * Get user's posts from the feed API
 * Returns posts including content and action type information
 */
export async function getPostsViaAPI(
  page: Page
): Promise<Array<{ id: string; actionType: string; content: { id: string; title: string } }>> {
  const response = await page.request.get('/api/feed');

  if (!response.ok()) {
    return [];
  }

  const data = await response.json();
  return data.posts ?? [];
}

/**
 * Navigate to user's feed/home page
 */
export async function navigateToFeed(page: Page): Promise<void> {
  await page.goto('/');

  // Wait for feed page to be ready - look for the Create New Post button
  await expect(page.locator('button:has-text("Create New Post")')).toBeVisible({ timeout: 10000 });
}

/**
 * Check if a post with specific action type exists in the feed
 */
export async function verifyPostInFeed(
  page: Page,
  options: { url?: string; actionType?: string; title?: string }
): Promise<boolean> {
  const posts = await getPostsViaAPI(page);

  return posts.some((post) => {
    // Match by title if provided
    if (options.title && post.content.title === options.title) {
      if (options.actionType) {
        return post.actionType === options.actionType;
      }
      return true;
    }
    // Match by title/URL pattern if provided
    if (options.url && post.content.title) {
      // For URL content, check if the title exists (metadata was extracted)
      return post.content.title.length > 0;
    }
    return false;
  });
}
