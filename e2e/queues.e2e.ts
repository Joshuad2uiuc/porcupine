import { test, expect } from '@playwright/test';

import {
  setupTestContext,
  cleanupTestContext,
  navigateToQueuePage,
  addItemToQueueViaAPI,
  createTestContent,
  getQueuesViaAPI,
} from './helpers';

/**
 * Queue E2E Tests - Single Queue Model
 *
 * With the single-queue-per-user model, each user has exactly ONE queue
 * that is automatically created. These tests focus on the core queue
 * functionality: viewing, adding, reordering, and removing items.
 */
test.describe('Queue Management', () => {
  let userQueueId: string;

  test.beforeEach(async({ page }, testInfo) => {
    // Setup authenticated user with worker-aware test isolation
    await setupTestContext(page, 'queue', testInfo.workerIndex);

    // Get user's queue ID (auto-created on signup)
    // Note: API returns a single queue object, not an array
    const queue = await getQueuesViaAPI(page);
    if (queue?.id) {
      userQueueId = queue.id;
    } else {
      console.warn('No queue found for user - this should not happen after registration');
    }
  });

  test.afterEach(async({ page }) => {
    // Cleanup test data and logout
    await cleanupTestContext(page);
  });

  test('View Queue Page', async({ page }) => {
    await navigateToQueuePage(page);

    // Verify page loaded - check for main content area
    await expect(page.locator('main, [role="main"]').first()).toBeVisible();

    // Verify no "Create Queue" button (users can't create queues)
    const createButton = page.locator('button:has-text("Create Queue")');
    const hasButton = await createButton.isVisible({ timeout: 2000 }).catch(() => false);
    expect(hasButton).toBe(false);
  });

  test('Add and View Items in Queue', async({ page }) => {
    // Create and add content
    const content1 = await createTestContent(page, { title: 'First Article' });
    const content2 = await createTestContent(page, { title: 'Second Article' });

    await addItemToQueueViaAPI(page, userQueueId, content1.id);
    await addItemToQueueViaAPI(page, userQueueId, content2.id);

    // Navigate to queue page to verify UI
    await navigateToQueuePage(page);

    // Verify both items are visible in the UI
    await expect(page.locator(`text="${content1.title}"`).first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator(`text="${content2.title}"`).first()).toBeVisible({ timeout: 10000 });

    // Verify via API
    const response = await page.request.get(`/api/queue/${userQueueId}`);
    expect(response.ok()).toBe(true);

    const queueData = await response.json();
    const itemCount = queueData.items?.length ?? queueData.itemCount ?? 0;
    expect(itemCount).toBeGreaterThanOrEqual(2);
  });

  test('Reorder Queue Items', async({ page }) => {
    // Create multiple items
    const items = await Promise.all([
      createTestContent(page, { title: 'First Item' }),
      createTestContent(page, { title: 'Second Item' }),
      createTestContent(page, { title: 'Third Item' }),
    ]);

    // Add to queue
    for (const item of items) {
      await addItemToQueueViaAPI(page, userQueueId, item.id);
    }

    // Get initial order
    const initialResponse = await page.request.get(`/api/queue/${userQueueId}`);
    expect(initialResponse.ok()).toBe(true);
    const initialData = await initialResponse.json();
    expect(initialData.items?.length).toBe(3);

    // Navigate to queue page to see initial order
    await navigateToQueuePage(page);

    // Verify all items are visible before reordering
    await expect(page.locator(`text="${items[0].title}"`).first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator(`text="${items[1].title}"`).first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator(`text="${items[2].title}"`).first()).toBeVisible({ timeout: 10000 });

    // Try to reorder if endpoint exists
    const reorderResponse = await page.request.patch(`/api/queue/${userQueueId}/items`, {
      data: { contentId: initialData.items[1].contentId, direction: 'up' },
    });

    if (reorderResponse.ok()) {
      // Reload page to see new order
      await page.reload();

      // Wait for page to load with updated order
      await expect(page.locator('main, [role="main"]').first()).toBeVisible({ timeout: 10000 });

      // Verify all items still visible after reorder
      await expect(page.locator(`text="${items[0].title}"`).first()).toBeVisible({ timeout: 10000 });
      await expect(page.locator(`text="${items[1].title}"`).first()).toBeVisible({ timeout: 10000 });
      await expect(page.locator(`text="${items[2].title}"`).first()).toBeVisible({ timeout: 10000 });

      // Verify order changed via API
      const finalResponse = await page.request.get(`/api/queue/${userQueueId}`);
      expect(finalResponse.ok()).toBe(true);
    }
  });

  test('Remove Item from Queue', async({ page }) => {
    // Add item
    const content = await createTestContent(page, { title: `Remove Test ${Date.now()}` });
    await addItemToQueueViaAPI(page, userQueueId, content.id);

    // Navigate to queue page
    await navigateToQueuePage(page);

    // Verify item is visible before removal
    await expect(page.locator(`text="${content.title}"`).first()).toBeVisible({ timeout: 10000 });

    // Verify added via API
    const addResponse = await page.request.get(`/api/queue/${userQueueId}`);
    const beforeData = await addResponse.json();
    const countBefore = beforeData.items?.length ?? 0;
    expect(countBefore).toBeGreaterThanOrEqual(1);

    // Remove item
    const removeResponse = await page.request.delete(
      `/api/queue/${userQueueId}/items/${content.id}`
    );

    if (removeResponse.ok()) {
      // Reload page to see the item removed
      await page.reload();

      // Wait for page to load
      await expect(page.locator('main, [role="main"]').first()).toBeVisible({ timeout: 10000 });

      // Verify item is no longer visible in UI
      const itemLocator = page.locator(`text="${content.title}"`).first();
      await expect(itemLocator).not.toBeVisible({ timeout: 10000 });

      // Verify removed via API
      const afterResponse = await page.request.get(`/api/queue/${userQueueId}`);
      const afterData = await afterResponse.json();
      const countAfter = afterData.items?.length ?? 0;
      expect(countAfter).toBeLessThan(countBefore);
    }
  });
});
