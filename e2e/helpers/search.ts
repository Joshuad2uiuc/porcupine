import { type Page, expect } from '@playwright/test';

export interface SearchOptions {
  type?: 'all' | 'content' | 'user';
  filters?: Record<string, string>;
}

/**
 * Navigate to search page
 */
export async function navigateToSearchPage(page: Page): Promise<void> {
  await page.goto('/search');

  // Wait for search input to be visible (indicates page is hydrated and ready)
  await expect(page.locator('input[type="search"], input[placeholder*="Search"]')).toBeVisible({ timeout: 10000 });
}

/**
 * Perform a search using the search input
 */
export async function performSearch(page: Page, query: string): Promise<void> {
  const searchInput = page.locator('input[type="search"], input[placeholder*="Search"]').first();
  await expect(searchInput).toBeVisible();

  // Click first for SolidJS HydrationSafeInput reactivity, then fill
  await searchInput.click();
  await searchInput.fill(query);

  // Press Enter or click search button
  const searchButton = page.locator('button:has-text("Search"), button[type="submit"]').first();
  if (await searchButton.isVisible({ timeout: 2000 })) {
    await searchButton.click();
  } else {
    await searchInput.press('Enter');
  }

  // Wait for search results or no results message to appear
  await Promise.race([
    expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 }),
    expect(page.locator('text=No results')).toBeVisible({ timeout: 10000 }),
  ]);
}

/**
 * Wait for search results to appear
 */
export async function waitForSearchResults(page: Page): Promise<void> {
  // Wait for loading to finish
  await expect(page.locator('text=Searching...')).not.toBeVisible({ timeout: 10000 });

  // Wait for results or no results message to appear
  await Promise.race([
    expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 }),
    expect(page.locator('text=No results')).toBeVisible({ timeout: 10000 }),
  ]);
}

/**
 * Get the number of content results displayed
 */
export async function getContentResultCount(page: Page): Promise<number> {
  // Look for content result cards
  const contentResults = page.locator('[class*="content-result"], [class*="ContentSearchResult"]');
  return contentResults.count();
}

/**
 * Get the number of user results displayed
 */
export async function getUserResultCount(page: Page): Promise<number> {
  // Look for user result cards
  const userResults = page.locator('[class*="user-result"], [class*="UserSearchResult"]');
  return userResults.count();
}

/**
 * Check if "No results" message is displayed
 */
export async function isNoResultsMessageVisible(page: Page): Promise<boolean> {
  const noResults = page.locator('text=No results');
  return noResults.isVisible({ timeout: 3000 }).catch(() => false);
}

/**
 * Click on a search result (content or user)
 */
export async function clickSearchResult(page: Page, index = 0): Promise<string> {
  // Get all clickable results
  const results = page.locator('a[href*="/content/"], a[href*="/profile/"]');

  const resultCount = await results.count();
  if (resultCount === 0) {
    throw new Error('No search results found to click');
  }

  if (index >= resultCount) {
    throw new Error(`Result index ${index} out of bounds (${resultCount} results)`);
  }

  const href = await results.nth(index).getAttribute('href');
  await results.nth(index).click();

  // Wait for navigation by checking for content page or profile page elements
  if (href?.includes('/content/')) {
    await expect(page.locator('h1, [class*="content-title"], [class*="ContentTitle"]')).toBeVisible({ timeout: 10000 });
  } else if (href?.includes('/profile/')) {
    await expect(page.locator('h1, [class*="profile-header"], [class*="ProfileHeader"]')).toBeVisible({ timeout: 10000 });
  }

  return href ?? '';
}

/**
 * Apply a content type filter
 */
export async function applyContentTypeFilter(page: Page, contentType: string): Promise<void> {
  // Look for filter dropdown or tabs
  const filterSelect = page.locator('select[name="type"], select[id*="filter"]');

  if (await filterSelect.isVisible({ timeout: 2000 })) {
    await filterSelect.selectOption(contentType);
  } else {
    // Try clicking on a filter tab/button
    const filterButton = page.locator(`button:has-text("${contentType}"), [role="tab"]:has-text("${contentType}")`);
    if (await filterButton.isVisible({ timeout: 2000 })) {
      await filterButton.click();
    }
  }

  // Wait for filtered results or no results message to appear
  await Promise.race([
    expect(page.locator('text=results for')).toBeVisible({ timeout: 10000 }),
    expect(page.locator('text=No results')).toBeVisible({ timeout: 10000 }),
  ]);
}

/**
 * Get the search query from the URL
 */
export async function getSearchQueryFromURL(page: Page): Promise<string> {
  const url = new URL(page.url());
  return url.searchParams.get('q') ?? '';
}

/**
 * Clear the search input
 */
export async function clearSearchInput(page: Page): Promise<void> {
  const searchInput = page.locator('input[type="search"], input[placeholder*="Search"]').first();

  // Click clear button if available
  const clearButton = page.locator('button[aria-label="Clear"], button:has-text("Clear")').first();
  if (await clearButton.isVisible({ timeout: 2000 })) {
    await clearButton.click();
  } else {
    // Click first for SolidJS HydrationSafeInput reactivity, then clear
    await searchInput.click();
    await searchInput.clear();
  }
}

/**
 * Search for content via API (for faster test setup)
 */
export async function searchViaAPI(
  page: Page,
  query: string,
  options?: SearchOptions
): Promise<{
  contentResults: Array<{ id: string; title: string; type: string }>;
  userResults: Array<{ id: string; handle: string; name: string }>;
  total: number;
}> {
  const params = new URLSearchParams({
    q: query,
    type: options?.type ?? 'all',
    limit: '20',
  });

  const response = await page.request.get(`/api/search?${params.toString()}`);

  if (!response.ok()) {
    throw new Error(`Search API failed: ${response.status()}`);
  }

  return response.json();
}

/**
 * Verify search result contains expected text
 */
export async function verifyResultContainsText(page: Page, text: string): Promise<boolean> {
  const results = page.locator(`text=${text}`);
  return results.first().isVisible({ timeout: 5000 }).catch(() => false);
}

/**
 * Get the total results count from the UI
 */
export async function getTotalResultsCount(page: Page): Promise<number> {
  // Look for "X results for" text
  const resultsText = page.locator('text=/\\d+ results? for/i');
  const text = await resultsText.textContent() ?? '';
  const match = text.match(/(\d+)\s+results?/i);
  return match?.[1] ? Number.parseInt(match[1], 10) : 0;
}
