import { apiClient } from '../../../api/client';
import type { Queue } from '../../../shared/types/lists';
import type { Result } from '../../../shared/types/utility';

// Note: Using Queue from shared types instead of local QueueItem to avoid naming conflict
export type QueueItem = Queue;

export interface QueueContentItem {
  queueItemId: string;
  addedToQueueAt: string;
  queueOrder: string;
  id: string;
  title: string;
  type: string;
  author?: string;
  coverImage?: string;
  description?: string;
  domain?: string;
  pages?: number;
  publishedDate?: string;
  // UI state fields required by Content component
  inLibrary: boolean;
  hasRead: boolean;
  wantToRead: boolean;
}

export interface QueueWithContent {
  queue: QueueItem;
  items: QueueContentItem[];
}

export class QueueService {
  /**
   * Get the user's queue (singular - each user has exactly one queue)
   */
  static async fetchQueue(_userId: string): Promise<QueueItem> {
    return apiClient.getUserQueue();
  }

  /**
   * Get queue with content items
   */
  static async getQueueWithContent(): Promise<Result<QueueWithContent, Error>> {
    const queueItemsResult = await apiClient.getUserQueueItems().then(
      (data) => ({ success: true, data, error: null }),
      (error) => ({ success: false, data: null, error })
    );

    const userQueueResult = await apiClient.getUserQueue().then(
      (data) => ({ success: true, data, error: null }),
      (error) => ({ success: false, data: null, error })
    );

    // Check if either API call failed
    if (!queueItemsResult.success) {
      return {
        success: false,
        error: queueItemsResult.error instanceof Error ? queueItemsResult.error : new Error('Failed to fetch queue items')
      };
    }

    if (!userQueueResult.success) {
      return {
        success: false,
        error: userQueueResult.error instanceof Error ? userQueueResult.error : new Error('Failed to fetch user queue')
      };
    }

    const queueItems = queueItemsResult.data;
    const userQueue = userQueueResult.data;

    if (!userQueue) {
      return {
        success: false,
        error: new Error('Failed to fetch user queue')
      };
    }

    interface QueueItemWithContent {
      id: string;
      addedAt: string;
      position: string;
      content: {
        id: string;
        title: string;
        type: string;
        author?: string;
        coverImage?: string;
        description?: string;
        domain?: string;
        pages?: number;
        publishedDate?: string;
      };
    }

    // Transform queue items to have content data at root level
    const transformedItems: QueueContentItem[] = (queueItems as unknown as QueueItemWithContent[]).map((item) => ({
      ...item.content,
      queueItemId: item.id,
      addedToQueueAt: item.addedAt,
      queueOrder: item.position,
      // Add required UI state fields for Content component
      inLibrary: false,
      hasRead: false,
      wantToRead: false
    }));

    return {
      success: true,
      data: {
        queue: userQueue,
        items: transformedItems
      }
    };
  }

  /**
   * Format queue statistics
   */
  static formatQueueStats(queue: QueueItem): string {
    const itemCount = queue.itemCount ?? 0;
    return `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
  }

  /**
   * Format last updated timestamp
   */
  static formatLastUpdated(queue: QueueItem): string {
    if (!queue.createdAt) {return 'Never';}

    const MS_PER_SECOND = 1000;
    const SECONDS_PER_MINUTE = 60;
    const MINUTES_PER_HOUR = 60;
    const HOURS_PER_DAY = 24;
    const DAYS_PER_WEEK = 7;
    const DAYS_PER_MONTH = 30;
    const MS_PER_DAY = MS_PER_SECOND * SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;

    const date = new Date(queue.createdAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / MS_PER_DAY);

    if (diffDays === 0) {return 'Today';}
    if (diffDays === 1) {return 'Yesterday';}
    if (diffDays < DAYS_PER_WEEK) {return `${diffDays} days ago`;}
    if (diffDays < DAYS_PER_MONTH) {return `${Math.floor(diffDays / DAYS_PER_WEEK)} weeks ago`;}

    return date.toLocaleDateString();
  }

  /**
   * Remove item from queue
   */
  static async removeItemFromQueue(contentId: string): Promise<void> {
    await apiClient.removeFromQueue(contentId);
  }

  /**
   * Add item to queue
   */
  static async addItemToQueue(contentId: string): Promise<void> {
    await apiClient.addToQueue(contentId);
  }
}
