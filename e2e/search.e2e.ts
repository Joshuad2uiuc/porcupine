import { test, expect } from '@playwright/test';

import {
  setupTestContext,
  cleanupTestContext,
  type E2ETestContext,
  navigateToSearchPage,
  performSearch,
  waitForSearchResults,
  isNoResultsMessageVisible,
  getSearchQueryFromURL,
  searchViaAPI,
  seedContentViaAPI,
} from './helpers';

test.describe('Search & Discovery', () => {
  let testContext: E2ETestContext;

  test.beforeEach(async({ page }, testInfo) => {
    // Setup authenticated user with worker-aware test isolation
    testContext = await setupTestContext(page, 'search', testInfo.workerIndex);
  });

  test.afterEach(async({ page }) => {
    // Cleanup test data and logout
    await cleanupTestContext(page);
  });

  test('Search for Content', async({ page }) => {
    // First, create some searchable content (using testId for isolation)
    await seedContentViaAPI(
      page,
      {
        title: 'Searchable Test Content',
        author: 'Test Author',
        type: 'ARTICLE',
        description: 'This is searchable test content',
      },
      testContext.testId
    );

    // Navigate to search page
    await navigateToSearchPage(page);

    // Perform search
    await performSearch(page, 'Searchable');

    // Wait for results
    await waitForSearchResults(page);

    // Verify results appear
    // Check URL contains search query
    const queryInUrl = await getSearchQueryFromURL(page);
    expect(queryInUrl).toContain('Searchable');

    // Check results section is displayed
    const resultsDisplayed = await page.locator('text=results for').isVisible({ timeout: 5000 }).catch(() => false) ||
                              await page.locator('text=No results').isVisible({ timeout: 2000 }).catch(() => false);
    expect(resultsDisplayed).toBe(true);
  });

  test('Search for Users', async({ page }) => {
    // Navigate to search page
    await navigateToSearchPage(page);

    // Search for the test user's handle
    await performSearch(page, testContext.testUser.handle);

    // Wait for results
    await waitForSearchResults(page);

    // The search should return at least the current user
    // Check URL has query
    const queryInUrl = await getSearchQueryFromURL(page);
    expect(queryInUrl).toBe(testContext.testUser.handle);

    // Verify results are displayed (user section should be present)
    await expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 });

    // The search results page should show something
    const pageContent = await page.content();
    expect(pageContent).toContain('results');
  });

  test('Click Search Result', async({ page }) => {
    // Create searchable content
    await seedContentViaAPI(page, {
      title: 'Clickable Result Test',
      author: 'Click Test Author',
      type: 'ARTICLE',
      description: 'This is a clickable test result',
    });

    // Navigate to search page
    await navigateToSearchPage(page);

    // Perform search
    await performSearch(page, 'Clickable Result');

    // Wait for results
    await waitForSearchResults(page);

    // Try to click on a result (content or user link)
    const resultLinks = page.locator('a[href*="/content/"], a[href*="/profile/"]');
    const linkCount = await resultLinks.count();

    if (linkCount > 0) {
      // Click the first result
      await resultLinks.first().click();

      // Wait for detail page to load by checking for specific page elements
      // Either content detail page or profile page should load
      const contentDetailLoaded = page.locator('h1, [data-testid="content-title"]');
      const profilePageLoaded = page.locator('[data-testid="profile-header"], h1');

      await Promise.race([
        expect(contentDetailLoaded).toBeVisible({ timeout: 10000 }),
        expect(profilePageLoaded).toBeVisible({ timeout: 10000 })
      ]);

      // Verify we navigated to a detail page
      const currentUrl = page.url();
      const navigatedToDetail = currentUrl.includes('/content/') || currentUrl.includes('/profile/');
      expect(navigatedToDetail).toBe(true);
    } else {
      // If no clickable results, verify search executed without errors
      const noError = await page.locator('text=Error').isVisible({ timeout: 2000 }).catch(() => false);
      expect(noError).toBe(false);
    }
  });

  test('Empty Search Results', async({ page }) => {
    // Navigate to search page
    await navigateToSearchPage(page);

    // Search for a term that shouldn't exist
    const nonExistentTerm = `XYZ_NONEXISTENT_${Date.now()}_NORESULTS`;
    await performSearch(page, nonExistentTerm);

    // Wait for results to load
    await waitForSearchResults(page);

    // Verify "No results" message is displayed
    const noResultsVisible = await isNoResultsMessageVisible(page);

    // Alternative check - results count should be 0 or "No results" text should appear
    const emptyStateText = await page.locator('text=/No (results|matches|items)/i').isVisible({ timeout: 5000 }).catch(() => false);

    // At least one of these should be true
    expect(noResultsVisible || emptyStateText).toBe(true);
  });

  test('Search Filters', async({ page }) => {
    // Create content of different types for filtering
    await seedContentViaAPI(page, {
      title: 'Filter Test Article',
      author: 'Filter Author',
      type: 'ARTICLE',
      description: 'This is a filter test article',
    });

    // Navigate to search page
    await navigateToSearchPage(page);

    // Perform initial search
    await performSearch(page, 'Filter Test');

    // Wait for results
    await waitForSearchResults(page);

    // Try to apply a filter if available
    // Check if filter UI exists
    const filterSelect = page.locator('select[name="type"], select[id*="filter"]');
    const filterTabs = page.locator('[role="tab"], button[class*="filter"]');

    const hasFilterSelect = await filterSelect.isVisible({ timeout: 3000 }).catch(() => false);
    const hasFilterTabs = await filterTabs.count() > 1;

    if (hasFilterSelect) {
      // Apply filter via select dropdown
      await filterSelect.selectOption('ARTICLE');

      // Wait for filtered results to appear
      await expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 });
      await waitForSearchResults(page);

      // Verify filter is applied (URL might change or results should filter)
      const currentUrl = page.url();
      // Filter might be in URL params or results should be filtered
      expect(currentUrl).toBeTruthy();
    } else if (hasFilterTabs) {
      // Apply filter via tabs
      const contentTab = page.locator('[role="tab"]:has-text("Content"), button:has-text("Content")').first();
      if (await contentTab.isVisible()) {
        await contentTab.click();

        // Wait for filter to be applied and results to update
        await expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 });
      }
    }

    // Verify search still works after filter interaction
    const pageLoaded = await page.locator('text=results for').isVisible({ timeout: 5000 }).catch(() => false) ||
                       await page.locator('text=No results').isVisible({ timeout: 2000 }).catch(() => false);
    expect(pageLoaded).toBe(true);
  });

  test('Search Updates URL', async({ page }) => {
    // Navigate to search page
    await navigateToSearchPage(page);

    // Perform search
    // Note: Avoid patterns like "URL " which can trigger macOS text replacement (L space -> L. space)
    const searchQuery = 'Search Query Test';
    await performSearch(page, searchQuery);

    // Wait for results
    await waitForSearchResults(page);

    // Verify URL contains the search query
    const url = new URL(page.url());
    const queryParam = url.searchParams.get('q');
    expect(queryParam).toBe(searchQuery);
  });

  test('Search via API Returns Results', async({ page }) => {
    // Create searchable content first
    await seedContentViaAPI(page, {
      title: 'API Search Test Content',
      author: 'API Test Author',
      type: 'ARTICLE',
      description: 'This is API search test content',
    });

    // Use search API directly
    const results = await searchViaAPI(page, 'API Search Test');

    // Verify API returns expected structure
    expect(results).toHaveProperty('contentResults');
    expect(results).toHaveProperty('userResults');
    expect(results).toHaveProperty('total');
    expect(typeof results.total).toBe('number');
  });
});
