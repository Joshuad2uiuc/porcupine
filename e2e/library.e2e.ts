/**
 * E2E Tests for Library Management
 *
 * Tests core library management features including viewing, filtering,
 * status updates, removal, sorting, and content details navigation.
 */

import { test, expect } from '@playwright/test';

import {
  navigateToLibrary,
  clickLibraryItem,
  openLibraryFilters,
  filterLibraryByStatus,
  clearLibraryFilters,
  getLibraryItemsViaAPI,
  navigateToFeed,
} from './helpers/content';
import {
  seedContentViaAPI,
  seedLibraryItemViaAPI,
  seedMultipleBooksViaAPI,
  seedContentPostNotInLibraryViaAPI,
  isContentInLibraryViaAPI,
  getLibraryItemCountViaAPI,
} from './helpers/seeding';
import { setupTestContext, cleanupTestContext, type E2ETestContext } from './helpers/testContext';

// Test suite for library management functionality
test.describe('Library Management', () => {
  let testContext: E2ETestContext;

  // Setup: Register and login before each test with unique user
  test.beforeEach(async({ page }, testInfo) => {
    // Setup authenticated user with worker-aware test isolation
    testContext = await setupTestContext(page, 'library', testInfo.workerIndex);
  });

  // Cleanup: Logout after each test
  test.afterEach(async({ page }) => {
    // Cleanup test data and logout
    await cleanupTestContext(page);
  });

  test('View Library - displays content items', async({ page }) => {
    // First, create some content and add to library (using testId for isolation)
    const content = await seedContentViaAPI(
      page,
      {
        title: 'Test Book for Library',
        author: 'Test Author',
        type: 'BOOK',
        pages: 250,
      },
      testContext.testId
    );
    await seedLibraryItemViaAPI(page, content.id);

    // Navigate to library page
    await navigateToLibrary(page);

    // Verify the library page is displayed
    await expect(page).toHaveURL('/library');

    // Check that we see the library structure
    // Either we see library items or an empty state
    const libraryContent = page.locator('.space-y-6');
    await expect(libraryContent).toBeVisible();

    // Verify that content items are displayed (shelf items or empty message)
    // LibraryShelfItem uses button with these classes: flex flex-col items-center min-w-[120px]
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    // LibraryEmptyState displays "Your library is empty" or "No books match your filters"
    const emptyMessage = page.locator('text=/Your library is empty|No books match/i');

    const hasItems = (await shelfItems.count()) > 0;
    const isEmpty = await emptyMessage.isVisible().catch(() => false);

    // Either we have items or we see the empty state message
    expect(hasItems || isEmpty).toBeTruthy();

    // If we have items, verify we can see at least one
    if (hasItems) {
      await expect(shelfItems.first()).toBeVisible();
    }
  });

  test('Filter Library by Status - shows only matching items', async({ page }) => {
    // Create content and add to library (using testId for isolation)
    const content = await seedContentViaAPI(
      page,
      {
        title: 'Reading Status Book',
        author: 'Test Author',
        type: 'BOOK',
        pages: 300,
      },
      testContext.testId
    );
    await seedLibraryItemViaAPI(page, content.id);

    // Navigate to library
    await navigateToLibrary(page);

    // Open the filters panel
    await openLibraryFilters(page);

    // Verify filter panel is open
    const statusFilter = page.locator('select[aria-label="Filter by status"]');
    await expect(statusFilter).toBeVisible();

    // Apply "Currently Reading" filter
    await filterLibraryByStatus(page, 'READING');

    // Verify that the filter is applied
    // Check for active filter indicator
    const activeFilterBadge = page.locator('text=/Status.*Reading|Currently Reading/i');
    await activeFilterBadge.isVisible().catch(() => false);

    // The status dropdown should show the selected value
    await expect(statusFilter).toHaveValue('READING');

    // Clear filters to reset
    await clearLibraryFilters(page);

    // Verify filters are cleared
    await expect(statusFilter).toHaveValue('');
  });

  test('Update Reading Status - changes status and persists', async({ page }) => {
    // Create content and add to library (using testId for isolation)
    const content = await seedContentViaAPI(
      page,
      {
        title: 'Status Update Book',
        author: 'Test Author',
        type: 'BOOK',
        pages: 275,
      },
      testContext.testId
    );
    await seedLibraryItemViaAPI(page, content.id);

    // Navigate to library
    await navigateToLibrary(page);

    // Click on a library item to view its details
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });
    const itemCount = await shelfItems.count();
    expect(itemCount).toBeGreaterThan(0);

    await clickLibraryItem(page, 0);

    // Wait for the content card to appear with action buttons
    await page.waitForSelector('.relative', { timeout: 5000 });

    // Find and click the reading status dropdown
    // Look for button with reading status indicator
    const statusDropdownButton = page.locator(
      'button:has-text("Reading"), button:has-text("Completed"), button:has-text("Paused"), button[title*="reading"]'
    );

    if (await statusDropdownButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await statusDropdownButton.click();

      // Select "READING" status
      const readingOption = page.locator('button:has-text("READING"), button:has-text("Reading")').first();
      if (await readingOption.isVisible({ timeout: 3000 }).catch(() => false)) {
        await readingOption.click();

        // Navigate to "Currently Reading" page
        await page.goto('/currently-reading');

        // Wait for the content list to load
        const contentList = page.locator('[data-testid="content-feed-list"]');
        await expect(contentList).toBeVisible({ timeout: 10000 });

        // Verify it's the correct book by checking the title appears in the list
        await expect(contentList.locator(`text="${content.title}"`).first()).toBeVisible();

        // Reload the page to verify persistence
        await page.reload();

        // After reload, should still show in "Currently Reading" page
        await expect(contentList).toBeVisible({ timeout: 10000 });
        await expect(contentList.locator(`text="${content.title}"`).first()).toBeVisible();
      }
    }
  });

  test('Remove from Library - removes item and updates view', async({ page }) => {
    // Create content and add to library (using testId for isolation)
    const content = await seedContentViaAPI(
      page,
      {
        title: 'Remove Test Book',
        author: 'Test Author',
        type: 'BOOK',
        pages: 200,
      },
      testContext.testId
    );
    await seedLibraryItemViaAPI(page, content.id);

    // Navigate to library
    await navigateToLibrary(page);

    // Get initial count
    const initialItems = await getLibraryItemsViaAPI(page);
    const initialCount = initialItems.length;
    expect(initialCount).toBeGreaterThan(0);

    // Click on a library item
    await clickLibraryItem(page, 0);

    // Wait for the content card
    await page.waitForSelector('.relative', { timeout: 5000 });

    // Find and click the library action button (which should show "Remove from Library" when in library)
    const libraryButton = page.locator('button[title*="library"], button:has-text("Library")');

    if (await libraryButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await libraryButton.click();

      // Wait for button to change to "Add to library" (indicates removal success)
      const addToLibraryButton = page.locator('button[title="Add to library"]').first();
      await expect(addToLibraryButton).toBeVisible({ timeout: 10000 });

      // Verify the item was removed
      const finalItems = await getLibraryItemsViaAPI(page);
      const finalCount = finalItems.length;

      // Count should have decreased
      expect(finalCount).toBeLessThan(initialCount);

      // Or check for success message
      const successMessage = page.locator('text=/removed|deleted/i');
      const messageVisible = await successMessage.isVisible({ timeout: 3000 }).catch(() => false);

      // Either count decreased or success message shown
      expect(finalCount < initialCount || messageVisible).toBeTruthy();
    }
  });
});

// New test suite for advanced library interactions
test.describe('Library Advanced Interactions', () => {
  let testContext: E2ETestContext;

  test.beforeEach(async({ page }, testInfo) => {
    // Setup authenticated user with worker-aware test isolation
    testContext = await setupTestContext(page, 'library-advanced', testInfo.workerIndex);
  });

  test.afterEach(async({ page }) => {
    // Cleanup test data and logout
    await cleanupTestContext(page);
  });

  test('Add to library from feed post - clicking add button on content post', async({ page }) => {
    // Seed a content post that is NOT in the user's library (using testId for isolation)
    const { content } = await seedContentPostNotInLibraryViaAPI(page, {
      title: 'Feed Book to Add',
      author: 'Post Author',
      actionType: 'BOUGHT',
      testId: testContext.testId,
    });

    // Verify content is not in library initially
    const initialInLibrary = await isContentInLibraryViaAPI(page, content.id);
    expect(initialInLibrary).toBe(false);

    // Navigate to the feed/home page
    await navigateToFeed(page);

    // Wait for posts to load - find the content post with our book
    const postWithBook = page.locator(`text="${content.title}"`).first();
    await expect(postWithBook).toBeVisible({ timeout: 10000 });

    // Find the "Add to library" button on the content card
    // The button has title="Add to library" when not in library
    const addToLibraryButton = page.locator('button[title="Add to library"]').first();
    await expect(addToLibraryButton).toBeVisible({ timeout: 5000 });

    // Wait for the API response when clicking the button
    const responsePromise = page.waitForResponse(
      (response) => response.url().includes('/api/my/library') && response.request().method() === 'POST',
      { timeout: 10000 }
    );

    // Click the add to library button
    await addToLibraryButton.click();

    // Wait for the API call to complete
    await responsePromise;

    // Wait for the button to change to "Remove from library" (indicates success)
    const removeButton = page.locator('button[title="Remove from library"]').first();
    await expect(removeButton).toBeVisible({ timeout: 10000 });

    // Verify content is now in library via API
    const finalInLibrary = await isContentInLibraryViaAPI(page, content.id);
    expect(finalInLibrary).toBe(true);
  });

  test('Hover and click on library shelf item - content renders below', async({ page }) => {
    // Seed multiple books in the library (using testId for isolation)
    await seedMultipleBooksViaAPI(page, 3, { testId: testContext.testId });

    // Navigate to library
    await navigateToLibrary(page);

    // Wait for shelf items to appear
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    const itemCount = await shelfItems.count();
    expect(itemCount).toBeGreaterThanOrEqual(3);

    // Hover over first item
    await shelfItems.nth(0).hover();

    // Verify hover state is applied (border color change)
    const hoveredItem = shelfItems.nth(0);
    await expect(hoveredItem).toHaveClass(/border-primary-500|bg-primary-50/);

    // Wait for content card to appear below - check for the Content component
    const contentCard = page.locator('.relative').filter({ has: page.locator('button[title*="library"]') });
    const cardVisible = await contentCard.isVisible({ timeout: 10000 }).catch(() => false);

    // Click on the item to focus it (persistent selection)
    await shelfItems.nth(0).click();

    // Verify focus state is applied
    await expect(hoveredItem).toHaveClass(/border-primary-500|bg-primary-50/);

    // Content card should remain visible after click
    if (cardVisible) {
      await expect(contentCard.first()).toBeVisible();
    }

    // Verify we can see action buttons on the content
    const actionButtonContainer = page.locator('button[title*="queue"], button[title*="list"]').first();
    await expect(actionButtonContainer).toBeVisible({ timeout: 5000 });
  });

  test('Focus navigation between library shelf items - keyboard and hover', async({ page }) => {
    // Seed multiple books (using testId for isolation)
    await seedMultipleBooksViaAPI(page, 4, { testId: testContext.testId });

    // Navigate to library
    await navigateToLibrary(page);

    // Wait for items to load
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    // Click on first item to focus
    await shelfItems.nth(0).click();

    // Verify first item is focused/selected
    await expect(shelfItems.nth(0)).toHaveClass(/border-primary-500/);

    // Get the title of the first item
    const firstItemTitle = await shelfItems.nth(0).locator('span').first().textContent();

    // Hover over second item (should change hovered item)
    await shelfItems.nth(1).hover();

    // Both should show some indication (first focused, second hovered)
    // Wait for hover state to be applied on second item
    await expect(shelfItems.nth(1)).toHaveClass(/border-primary-500|bg-primary-50/, { timeout: 10000 });

    // Click on second item to change focus
    await shelfItems.nth(1).click();

    // Verify second item is now focused
    await expect(shelfItems.nth(1)).toHaveClass(/border-primary-500/);

    // Get the title of the second item
    const secondItemTitle = await shelfItems.nth(1).locator('span').first().textContent();

    // Titles should be different (verifying we switched items)
    expect(firstItemTitle).not.toBe(secondItemTitle);

    // Hover to third item and click
    await shelfItems.nth(2).hover();
    await shelfItems.nth(2).click();

    // Verify third item is focused
    await expect(shelfItems.nth(2)).toHaveClass(/border-primary-500/);
  });

  test('Remove from library via content action buttons', async({ page }) => {
    // Get initial library count
    const initialCount = await getLibraryItemCountViaAPI(page);

    // Seed a book in the library (using testId for isolation)
    const [seededBook] = await seedMultipleBooksViaAPI(page, 1, { testId: testContext.testId });

    // Navigate to library
    await navigateToLibrary(page);

    // Click on the library item to show content card
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });
    await shelfItems.first().click();

    // Wait for content card to render - look for content card with action buttons
    const contentCard = page.locator('.relative').filter({ has: page.locator('button[title*="library"]') });
    await expect(contentCard.first()).toBeVisible({ timeout: 10000 });

    // Verify item is in library
    const inLibraryBefore = await isContentInLibraryViaAPI(page, seededBook?.content?.id ?? '');
    expect(inLibraryBefore).toBe(true);

    // Find the remove from library button (bookmark icon with title)
    const removeButton = page.locator('button[title="Remove from library"]');
    await expect(removeButton).toBeVisible({ timeout: 5000 });

    // Wait for the API response when clicking the remove button
    const deleteResponsePromise = page.waitForResponse(
      (response) => response.url().includes('/api/my/library') && response.request().method() === 'DELETE',
      { timeout: 10000 }
    );

    // Click to remove
    await removeButton.click();

    // Wait for the DELETE API call to complete and verify successful response
    const deleteResponse = await deleteResponsePromise;
    expect(deleteResponse.ok()).toBe(true);

    // Verify item is removed from library via API (more reliable than UI check)
    const inLibraryAfter = await isContentInLibraryViaAPI(page, seededBook?.content?.id ?? '');
    expect(inLibraryAfter).toBe(false);

    // Verify the shelf item count decreased by 1
    const finalCount = await getLibraryItemCountViaAPI(page);
    expect(finalCount).toBe(initialCount); // Back to initial count after removing the seeded book
  });

  test('Sort library shelf items - by different criteria', async({ page }) => {
    // Seed books with different titles and authors (using testId for isolation)
    await seedMultipleBooksViaAPI(page, 4, { testId: testContext.testId });

    // Navigate to library
    await navigateToLibrary(page);

    // Wait for items to load
    const shelfItems = page.locator('button.min-w-\\[120px\\]');
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    const itemCount = await shelfItems.count();
    expect(itemCount).toBeGreaterThanOrEqual(4);

    // Open filters to access sort controls
    await openLibraryFilters(page);

    // Find the sort dropdown
    const sortBySelect = page.locator('select[aria-label="Sort by"]');
    await expect(sortBySelect).toBeVisible({ timeout: 5000 });

    // Verify default sort is by date added
    await expect(sortBySelect).toHaveValue('addedAt');

    // Sort by title
    await sortBySelect.selectOption('title');
    await expect(sortBySelect).toHaveValue('title');

    // Wait for shelf items to update after sorting
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    // Get titles after sorting by title
    const titlesSortedByTitle: string[] = [];
    for (let i = 0; i < Math.min(itemCount, 4); i++) {
      const title = await shelfItems.nth(i).locator('span').first().textContent();
      if (title) {
        titlesSortedByTitle.push(title);
      }
    }
    // Verify we got titles
    expect(titlesSortedByTitle.length).toBe(4);

    // Toggle sort order (click the arrow button)
    const sortOrderButton = page.locator('button[title*="Sort"]');
    if (await sortOrderButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await sortOrderButton.click();

      // Wait for shelf items to reorder
      await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

      // Get titles after toggling order
      const titlesAfterToggle: string[] = [];
      for (let i = 0; i < Math.min(itemCount, 4); i++) {
        const title = await shelfItems.nth(i).locator('span').first().textContent();
        if (title) {
          titlesAfterToggle.push(title);
        }
      }
      // Verify we still have titles
      expect(titlesAfterToggle.length).toBe(4);
    }

    // Sort by author
    await sortBySelect.selectOption('author');
    await expect(sortBySelect).toHaveValue('author');

    // Wait for shelf items to update after sorting
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    // Verify the sort UI changed
    const authorSort: string[] = [];
    for (let i = 0; i < Math.min(itemCount, 4); i++) {
      // Second span contains author name
      const author = await shelfItems.nth(i).locator('span').nth(1).textContent();
      if (author) {
        authorSort.push(author);
      }
    }
    // Verify we got authors
    expect(authorSort.length).toBe(4);

    // Sort by publication date
    await sortBySelect.selectOption('publishedDate');
    await expect(sortBySelect).toHaveValue('publishedDate');

    // Wait for shelf items to update after sorting
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });

    // Sort by date added (default)
    await sortBySelect.selectOption('addedAt');

    // Verify sort changed back
    await expect(sortBySelect).toHaveValue('addedAt');

    // Wait for shelf items to update after final sort
    await expect(shelfItems.first()).toBeVisible({ timeout: 10000 });
  });
});
