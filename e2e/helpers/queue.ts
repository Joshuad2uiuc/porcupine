import { type Page, expect } from '@playwright/test';

export interface QueueData {
  id?: string;
  name: string;
  description?: string;
  isPublic?: boolean;
  isDefault?: boolean;
}

/**
 * Get the user's queue via API - DEPRECATED
 * Users have exactly one queue. Use getQueuesViaAPI instead and take the first (only) queue.
 * @deprecated Use getQueuesViaAPI() to get the user's single queue
 */
export async function createQueueViaAPI(_page: Page, _queueData: QueueData): Promise<{ id: string; name: string }> {
  throw new Error('createQueueViaAPI is deprecated - users have a single queue that is created automatically');
}

/**
 * Delete a queue via API - DEPRECATED
 * Users cannot delete their single queue
 * @deprecated Users' queues cannot be deleted
 */
export async function deleteQueueViaAPI(_page: Page, _queueId: string): Promise<void> {
  throw new Error('deleteQueueViaAPI is deprecated - users cannot delete their single queue');
}

/**
 * Get user's single queue via API
 * Returns the user's queue (single-queue-per-user model)
 * The API returns a single queue object, not an array
 */
export async function getQueuesViaAPI(page: Page): Promise<{ id: string; name?: string; itemCount: number } | null> {
  const response = await page.request.get('/api/my/queues');

  if (!response.ok()) {
    throw new Error(`Failed to get queue: ${response.status()}`);
  }

  const queue = await response.json();

  // API returns a single queue object, not an array
  // Return null if queue doesn't exist (shouldn't happen after user registration)
  return queue?.id ? queue : null;
}

/**
 * Navigate to queue page and wait for content
 */
export async function navigateToQueuePage(page: Page): Promise<void> {
  await page.goto('/queue');

  // Wait for the page to load - look for main content area instead of multiple headings
  await expect(page.locator('main, [role="main"]').first()).toBeVisible({ timeout: 10000 });
}

/**
 * Create a queue through the UI - DEPRECATED
 * Users can no longer create queues through the UI
 * Use createQueueViaAPI instead
 */
export async function createQueueViaUI(_page: Page, _queueData: QueueData): Promise<void> {
  throw new Error('createQueueViaUI is deprecated - users cannot create queues through UI anymore');
}

/**
 * Click on a queue to view its details - DEPRECATED
 * Users have a single queue, so just navigate to /queue
 * Use navigateToQueuePage instead
 */
export async function clickOnQueue(_page: Page, _queueName: string): Promise<void> {
  throw new Error('clickOnQueue is deprecated - use navigateToQueuePage instead');
}

/**
 * Add content to a queue via API
 */
export async function addItemToQueueViaAPI(page: Page, queueId: string, contentId: string): Promise<void> {
  const response = await page.request.post(`/api/queue/${queueId}/items`, {
    data: { contentId },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to add item to queue: ${response.status()} - ${errorText}`);
  }
}

/**
 * Create sample content via API for queue tests
 * Uses the seeding API to bypass metadata extraction
 */
export async function createTestContent(page: Page, contentData?: {
  title?: string;
  url?: string;
  type?: string;
}): Promise<{ id: string; title: string }> {
  // Generate unique title if not provided
  const uniqueTitle = contentData?.title ?? `Test Content ${Date.now()}-${Math.random().toString(36).substring(7)}`;

  const response = await page.request.post('/api/test/seed-content', {
    data: {
      title: uniqueTitle,
      type: contentData?.type ?? 'ARTICLE',
      url: contentData?.url,
    },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to create content: ${response.status()} - ${errorText}`);
  }

  const result = await response.json();

  // API returns { success: true, content: { id, title, ... } }
  const contentId = result.content?.id;
  const contentTitle = result.content?.title ?? uniqueTitle;

  if (!contentId) {
    throw new Error(`Failed to extract content ID from response. Response structure: ${JSON.stringify(result).substring(0, 500)}`);
  }

  return { id: contentId, title: contentTitle };
}

/**
 * Reorder queue items via API
 * Uses the PATCH endpoint to move items up/down
 */
export async function reorderQueueItemsViaAPI(
  page: Page,
  queueId: string,
  contentId: string,
  direction: 'up' | 'down'
): Promise<void> {
  const response = await page.request.patch(`/api/queue/${queueId}/items`, {
    data: { contentId, direction },
  });

  if (!response.ok()) {
    const errorText = await response.text();
    throw new Error(`Failed to reorder queue items: ${response.status()} - ${errorText}`);
  }
}

/**
 * Check if a queue is displayed in the list - DEPRECATED
 * Users have a single queue, no list to check
 */
export async function isQueueVisible(_page: Page, _queueName: string): Promise<boolean> {
  throw new Error('isQueueVisible is deprecated - users have a single queue');
}

/**
 * Get queue item count from the UI
 */
export async function getQueueItemCount(page: Page): Promise<number> {
  // This depends on how items are displayed in the queue detail page
  const items = page.locator('[class*="queue-item"], [class*="content-card"]');
  return items.count();
}
