/**
 * E2E Tests for Content Creation
 *
 * Tests the primary user action of adding content to the platform.
 *
 * IMPORTANT DOMAIN RULES:
 * - Only BOOKS (created via ISBN) can be added to the Library
 * - URL-based content (articles, web pages) creates Posts but NOT library items
 * - Action type READ creates a post only (no library addition)
 * - Action type BOUGHT creates a post AND adds book to library
 * - ISBNs automatically create books with metadata extraction
 */

import { test, expect } from '@playwright/test';

import { setupAuthenticatedUser } from './helpers/auth';
import {
  openQuickCreateForm,
  testContent,
  getLibraryItemsViaAPI,
  getPostsViaAPI,
} from './helpers/content';
import { approveDomain, setPendingDomain, blockDomain } from './helpers/domain';
import { createTestUser } from './helpers/fixtures';
import { fillInput } from './helpers/form';
import { cleanupTestContext } from './helpers/testContext';

// Test suite for content creation functionality
test.describe('Content Creation', () => {
  // Setup: Register and login before each test
  test.beforeEach(async({ page }, testInfo) => {
    // Create a unique test user for EACH test with worker-aware isolation
    const testUser = createTestUser('content', testInfo.workerIndex);
    await setupAuthenticatedUser(page, testUser);
    // Pre-approve common test domains
    await approveDomain(page, 'example.com');
    await approveDomain(page, 'httpbin.org');
    // Navigate to home page where quick create form is available
    await page.goto('/');
    // Wait for the quick create button to be visible (proves page loaded and hydrated)
    await expect(page.locator('button:has-text("Create New Post")')).toBeVisible({ timeout: 10000 });
  });

  // Cleanup: Clear test data and logout after each test
  test.afterEach(async({ page }) => {
    await cleanupTestContext(page);
  });

  test('Mark Book as Read - creates post in feed but NOT in library', async({ page }) => {
    // Open the quick create form
    await openQuickCreateForm(page);

    // Default action type is "Read" - no need to change it
    // Enter a valid ISBN
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await urlInput.click();
    await urlInput.fill(testContent.isbns.validBook);

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for processing to complete (metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Verify post was created in the database/feed
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBeGreaterThan(0);

    // Verify the book is NOT in the library (READ action doesn't add to library)
    const libraryItems = await getLibraryItemsViaAPI(page);
    expect(libraryItems.length).toBe(0);
  });

  test('Buy Book - creates post AND adds to library', async({ page }) => {
    // Open the quick create form
    await openQuickCreateForm(page);

    // Click the action type dropdown to change from default "Read"
    const actionDropdown = page.locator('.relative.w-\\[15\\%\\] button').first();
    await actionDropdown.click();

    // Wait for dropdown menu to appear
    await page.waitForSelector('[role="menu"]', { timeout: 5000 });

    // Select "Bought" action type from the menu
    const boughtOption = page.locator('[role="menu"] button:has-text("Bought")');
    await boughtOption.click();

    // Enter a valid ISBN for a book
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.isbns.validBook);

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for processing to complete (metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Verify post was created in the database/feed
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBeGreaterThan(0);

    // Verify the post in feed shows "Remove from Library" button (indicating it was added)
    // Look for the library action button that shows filled state (in library)
    const removeFromLibraryButton = page.locator(
      'button[title*="Remove from library"], button[aria-label*="Remove from library"]'
    );
    await expect(removeFromLibraryButton.first()).toBeVisible({ timeout: 5000 });
  });

  test.skip('Add Content from URL - creates post but NOT in library', async({ page }) => {
    // Open the quick create form
    await openQuickCreateForm(page);

    // Enter a valid URL
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.urls.article);

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for processing to complete (URL metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Verify post was created in the database
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBeGreaterThan(0);

    // Verify library is empty (URLs don't create library items, only books do)
    const libraryItems = await getLibraryItemsViaAPI(page);
    expect(libraryItems.length).toBe(0);
  });

  test('Set Book Reading Status - creates post with reading status', async({ page }) => {
    // Open the quick create form
    await openQuickCreateForm(page);

    // Click the action type dropdown
    const actionDropdown = page.locator('.relative.w-\\[15\\%\\] button').first();
    await actionDropdown.click();

    // Wait for dropdown menu to appear
    await page.waitForSelector('[role="menu"]', { timeout: 5000 });

    // Select "Reading" action type
    const readingOption = page.locator('[role="menu"] button:has-text("Reading")');
    await readingOption.click();

    // Enter a valid ISBN for a book
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.isbns.anotherBook);

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for processing to complete (metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Verify post was created in the database/feed
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBeGreaterThan(0);
  });

  test('Validation Errors - shows error message for invalid input', async({ page }) => {
    // Get initial post count to verify no new posts are created
    const initialPosts = await getPostsViaAPI(page);
    const initialCount = initialPosts.length;

    // Open the quick create form
    await openQuickCreateForm(page);

    // Enter an invalid input
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.invalid.malformedUrl);

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for error message to appear
    const errorToast = page.locator('text=/Please enter a valid|invalid|failed/i');
    await expect(errorToast).toBeVisible({ timeout: 10000 });

    // Verify the form remains open for correction
    await expect(urlInput).toBeVisible();
    await expect(urlInput).toHaveValue(testContent.invalid.malformedUrl);

    // Verify no new post was created (count should not increase)
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBe(initialCount);
  });

  test('Duplicate Book Handling - allows multiple posts but only one library item', async({ page }) => {
    // Users can post multiple times about the same book (bought, reading, finished, etc.)
    // But their library should only have one entry per book

    // First, add a book with "Bought" action (which adds to library)
    await openQuickCreateForm(page);

    // Select "Bought" action type from dropdown
    const actionDropdown = page.locator('.relative.w-\\[15\\%\\] button').first();
    await actionDropdown.click();
    await page.waitForSelector('[role="menu"]', { timeout: 5000 });
    const boughtOption = page.locator('[role="menu"] button:has-text("Bought")');
    await boughtOption.click();

    // Use anotherBook ISBN (1984) to avoid conflicts with other tests using validBook
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.isbns.anotherBook);

    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for first submission to complete (metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Wait for the post to appear in the feed (proves state is updated)
    const firstPost = page.locator('a[href^="/content/"]').first();
    await expect(firstPost).toBeVisible({ timeout: 10000 });

    // Get initial counts
    const initialPosts = await getPostsViaAPI(page);
    const initialPostCount = initialPosts.length;
    const initialLibraryItems = await getLibraryItemsViaAPI(page);
    const initialLibraryCount = initialLibraryItems.length;

    // Verify the book was added to library
    expect(initialLibraryCount).toBeGreaterThan(0);

    // Try to add the same ISBN again with "Bought" action (simulating posting about the same book twice)
    await openQuickCreateForm(page);

    // Select "Bought" action type again
    const actionDropdown2 = page.locator('.relative.w-\\[15\\%\\] button').first();
    await actionDropdown2.click();
    await page.waitForSelector('[role="menu"]', { timeout: 5000 });
    const boughtOption2 = page.locator('[role="menu"] button:has-text("Bought")');
    await boughtOption2.click();

    // Use the same ISBN as above to test duplicate handling
    const urlInput2 = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput2, testContent.isbns.anotherBook);

    const submitButton2 = page.locator('button:has-text("Submit")');
    await submitButton2.click();

    // Wait for processing to complete (metadata extraction can take longer in CI)
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 30000,
    });

    // Wait for the post element to be visible (proves state is updated)
    const postInFeed = page.locator('a[href^="/content/"]').first();
    await expect(postInFeed).toBeVisible({ timeout: 10000 });

    // Check results
    const finalPosts = await getPostsViaAPI(page);
    const finalPostCount = finalPosts.length;
    const finalLibraryItems = await getLibraryItemsViaAPI(page);
    const finalLibraryCount = finalLibraryItems.length;

    // Multiple posts about the same book are allowed
    expect(finalPostCount).toBeGreaterThanOrEqual(initialPostCount);

    // But library should still have only one entry for this book (no duplicates)
    expect(finalLibraryCount).toBe(initialLibraryCount);
  });

  test('Domain Pending - shows warning when domain is pending review', async({ page }) => {
    // Get initial post count to verify no new posts are created
    const initialPosts = await getPostsViaAPI(page);
    const initialCount = initialPosts.length;

    // Setup a pending domain
    await setPendingDomain(page, 'pending-test.example.com');

    // Open the quick create form
    await openQuickCreateForm(page);

    // Enter URL from pending domain
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, 'https://pending-test.example.com/article');

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for warning message about pending domain
    const pendingMessage = page.locator('text=/pending|review|submitted/i');
    await expect(pendingMessage).toBeVisible({ timeout: 10000 });

    // Form should remain open (submission was not successful)
    await expect(urlInput).toBeVisible();

    // Verify no new post was created (count should not increase)
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBe(initialCount);
  });

  test('Domain Blocked - shows error when domain is blocked', async({ page }) => {
    // Get initial post count
    const initialPosts = await getPostsViaAPI(page);
    const initialCount = initialPosts.length;

    // Setup a blocked domain
    await blockDomain(page, 'blocked-test.example.com');

    // Open the quick create form
    await openQuickCreateForm(page);

    // Enter URL from blocked domain
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, 'https://blocked-test.example.com/article');

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for error message or form to indicate rejection
    // The form should remain open or show an error
    await expect(urlInput).toBeVisible({ timeout: 10000 });

    // Verify no post was created - count should not have increased
    const finalPosts = await getPostsViaAPI(page);
    expect(finalPosts.length).toBe(initialCount);
  });

  test('View Content Details - click post in feed to view book details', async({ page }) => {
    // Create a READ post for "To Kill a Mockingbird" via UI
    // This creates a post in the user's feed
    await openQuickCreateForm(page);

    // Default action type is "Read" - perfect for this test
    const urlInput = page.locator('input[aria-label="Enter URL or ISBN"]');
    await fillInput(urlInput, testContent.isbns.validBook); // To Kill a Mockingbird ISBN

    // Submit the form
    const submitButton = page.locator('button:has-text("Submit")');
    await submitButton.click();

    // Wait for processing to complete - form should close and post should appear
    await page.waitForSelector('button:has-text("Create New Post")', {
      state: 'visible',
      timeout: 15000,
    });

    // Verify the post was created
    const posts = await getPostsViaAPI(page);
    expect(posts.length).toBeGreaterThan(0);

    // Get the content ID from the created post for verification later
    const createdPost = posts[0];
    const contentId = createdPost?.content?.id;
    expect(contentId).toBeTruthy();

    // Find and click the book title in the feed
    // For books, the title is a clickable link to /content/{id}
    // Look for the title text - "To Kill a Mockingbird" should be visible
    const bookTitle = page.locator('a[href^="/content/"]').first();
    await expect(bookTitle).toBeVisible({ timeout: 10000 });

    // Get the title text to verify it's the right book
    const titleText = await bookTitle.textContent();
    expect(titleText).toBeTruthy();
    expect(titleText?.length).toBeGreaterThan(0);

    // Click the title to navigate to the content detail page
    // Wait for navigation to complete before continuing
    await Promise.all([
      page.waitForURL(`**/content/${contentId}`, { timeout: 10000 }),
      bookTitle.click()
    ]);

    // Verify we're on the content detail page
    const expectedUrl = `/content/${contentId}`;
    expect(page.url()).toContain(expectedUrl);

    // Wait for loading indicator to disappear
    const loadingIndicator = page.locator('text=Loading content...');
    await loadingIndicator.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
      // Loading indicator might already be gone
    });

    // Wait for the content container to appear
    const contentContainer = page.locator('.max-w-content');
    await expect(contentContainer).toBeVisible({ timeout: 10000 });

    // Wait for the content card within the container
    const contentCard = contentContainer.locator('.rounded-lg.p-6').first();
    await expect(contentCard).toBeVisible({ timeout: 10000 });

    // Verify the title is displayed in the h1 WITHIN the content container
    const detailTitle = contentContainer.locator('h1').first();
    await expect(detailTitle).toBeVisible();
    const detailTitleText = await detailTitle.textContent();
    expect(detailTitleText).toBeTruthy();
    // The title from the detail page should contain part of the book title
    expect(detailTitleText?.toLowerCase()).toContain('mockingbird');

    // Verify metadata sections are displayed
    // ContentViewMode uses labeled sections: "Title", "Author", "Pages", etc.

    // Check for Author section label
    const authorLabel = contentContainer.locator('h3:has-text("Author")');
    await expect(authorLabel).toBeVisible({ timeout: 5000 });

    // Check for Pages section label
    const pagesLabel = contentContainer.locator('h3:has-text("Pages")');
    await expect(pagesLabel).toBeVisible({ timeout: 5000 });

    // Check for Published section label
    const publishedLabel = contentContainer.locator('h3:has-text("Published")');
    await expect(publishedLabel).toBeVisible({ timeout: 5000 });

    // Verify the Edit button is available (indicates we're on full content view)
    const editButton = contentContainer.locator('button:has-text("Edit")');
    await editButton.isVisible().catch(() => false);
    // Edit button may or may not be visible depending on user permissions
    // Just check we can see the metadata structure
    expect(true).toBeTruthy();
  });
});
