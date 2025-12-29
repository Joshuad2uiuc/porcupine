// Queue Service
import type {
  Queue,
  QueueItem,
  ApiSuccessResponse,
} from '../../shared/types';
import { BaseApiService } from '../base';

// Queue-specific response types
// Note: The API response content shape differs from ContentItem - author can be null
// and type/domain have flexible types
interface QueueApiContent {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  contentUrl?: string;
  url?: string;
  coverImage?: string;
  contentType?: string;
  type?: string;
  author: { name: string; id?: string } | null;
  domain?: string | { id: string; name: string };
  savedDate?: string;
}

export interface QueueWithItemsResponse {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    queueId: string;
    contentId: string;
    userId: string;
    position: string;
    addedAt: string;
    content: QueueApiContent;
  }>;
  itemCount: number;
  isOwner: boolean;
}

export interface QueueStatsResponse {
  itemsInQueue: number;
  itemsRead: number;
  estimatedReadingTime: number;
  posts: number;
}

/**
 * Response type for user queue endpoint (id can be null if queue doesn't exist)
 * Note: Queues are always public, no isPublic field needed
 */
export interface UserQueueResponse {
  id: string | null;
  userId: string;
  createdAt: string;
  items: QueueWithItemsResponse['items'];
  itemCount: number;
  isOwner: boolean;
}

export class QueueService extends BaseApiService {
  /**
   * Get the user's queue (singular - each user has exactly one queue)
   */
  async getMyQueue(): Promise<Queue> {
    return this.request('/my/queues');
  }

  /**
   * Get queue with items (with ownership check)
   */
  async get(): Promise<QueueWithItemsResponse> {
    return this.request('/my/queues');
  }

  /**
   * Get another user's queue (for profile viewing)
   * Returns queue only if public, otherwise returns limited info
   */
  async getUserQueue(userId: string): Promise<UserQueueResponse> {
    return this.request(`/users/${userId}/queue`);
  }

  /**
   * Transform API queue item to QueueItem interface
   */
  private transformQueueItem(item: QueueWithItemsResponse['items'][0]): QueueItem {
    // Transform author - QueueItem.author expects undefined (not null)
    const author = this.transformAuthor(item.content.author);

    // Transform domain
    const domain = this.transformDomain(item.content.domain);

    // Get content type with fallback
    const contentType = item.content.type ?? item.content.contentType;
    const resolvedType = contentType ?? 'article';
    const resolvedDate = item.content.savedDate ?? new Date().toISOString();

    return {
      id: item.id,
      queueId: item.queueId,
      contentId: item.contentId,
      userId: item.userId,
      position: item.position,
      addedAt: item.addedAt,
      title: item.content.title,
      description: item.content.description,
      type: contentType,
      url: item.content.url ?? item.content.contentUrl,
      coverImage: item.content.coverImage ?? item.content.thumbnailUrl,
      createdAt: item.content.savedDate,
      updatedAt: item.content.savedDate,
      author,
      domain,
      content: {
        id: item.content.id,
        title: item.content.title,
        description: item.content.description,
        type: resolvedType,
        url: item.content.url ?? item.content.contentUrl,
        coverImage: item.content.coverImage ?? item.content.thumbnailUrl,
        createdAt: resolvedDate,
        updatedAt: resolvedDate,
        author: this.transformAuthorToContentFormat(item.content.author),
        domain,
      }
    };
  }

  /**
   * Transform author from API response to QueueItem format
   */
  private transformAuthor(
    apiAuthor: QueueApiContent['author']
  ): string | { id: string; name: string } | undefined {
    if (!apiAuthor) {
      return;
    }
    if (typeof apiAuthor === 'string') {
      return apiAuthor;
    }
    return {
      id: apiAuthor.id ?? '',
      name: apiAuthor.name
    };
  }

  /**
   * Transform author from API response to content.author format
   * Always returns { id: string; name: string } format for QueueItem.content compatibility
   */
  private transformAuthorToContentFormat(
    apiAuthor: QueueApiContent['author']
  ): { id: string; name: string } | undefined {
    if (!apiAuthor) {
      return;
    }
    if (typeof apiAuthor === 'string') {
      return { id: '', name: apiAuthor };
    }
    return { id: apiAuthor.id ?? '', name: apiAuthor.name };
  }

  /**
   * Transform domain from API response to QueueItem format
   */
  private transformDomain(
    apiDomain: QueueApiContent['domain']
  ): { id: string; name: string } | undefined {
    if (!apiDomain) {
      return;
    }
    if (typeof apiDomain === 'string') {
      return { id: '', name: apiDomain };
    }
    return apiDomain;
  }

  /**
   * Get items in the user's queue
   */
  async getItems(): Promise<QueueItem[]> {
    const queue = await this.get();
    return queue.items.map(item => this.transformQueueItem(item));
  }

  /**
   * Add item to the user's queue
   */
  async addItem(contentId: string, position?: string): Promise<QueueItem> {
    return this.request('/queue/items', {
      method: 'POST',
      body: JSON.stringify({ contentId, position })
    });
  }

  /**
   * Remove item from the user's queue
   */
  async removeItem(contentId: string): Promise<void> {
    return this.request(`/queue/items/${contentId}`, {
      method: 'DELETE'
    });
  }

  /**
   * Reorder queue item (up/down)
   */
  async reorderItem(
    contentId: string,
    direction: 'up' | 'down'
  ): Promise<ApiSuccessResponse> {
    return this.request('/queue/items', {
      method: 'PATCH',
      body: JSON.stringify({ contentId, direction }),
    });
  }

  /**
   * Reorder queue item by index (for drag and drop)
   */
  async reorderItemByIndex(
    contentId: string,
    fromIndex: number,
    toIndex: number
  ): Promise<ApiSuccessResponse> {
    return this.request('/queue/items', {
      method: 'PATCH',
      body: JSON.stringify({ contentId, fromIndex, toIndex, action: 'reorder' }),
    });
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<QueueStatsResponse> {
    return this.request('/queue/stats');
  }
}

