import { createSignal, createMemo } from 'solid-js';

import { apiClient } from '../../../api/client';
import type { ContentData } from '../../../shared/types/content';
import type { UserData } from '../../../shared/types/user';
import { ErrorLogger } from '../../../shared/utils/errorHandling';
import { toContentData } from '../../../shared/utils/toContentData';

/**
 * Queue data with transformed items for UI display.
 */
export interface QueueDisplayData {
  id: string;
  userId: string;
  createdAt: string;
  items: ContentData[];
  itemCount: number;
  isOwner: boolean;
}

export function useQueueData() {
  const [queueData, setQueueData] = createSignal<QueueDisplayData | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [currentUser, setCurrentUser] = createSignal<UserData | null>(null);

  const fetchData = async() => {
    ErrorLogger.info('fetchData started', 'QUEUE_DETAIL');
    setLoading(true);
    setError(null);

    // Get current user
    ErrorLogger.info('Getting current user...', 'QUEUE_DETAIL');
    const user = await apiClient.getCurrentUser();
    ErrorLogger.info(`Current user: ${user.id}`, 'QUEUE_DETAIL');
    const joinDate = user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt;
    setCurrentUser({
      id: user.id,
      handle: user.handle,
      displayName: user.name,
      joinDate,
      following: 0, // TODO: Get actual values
      followers: 0, // TODO: Get actual values
    });

    // Get the user's single queue
    ErrorLogger.info("Fetching user's queue", 'QUEUE_DETAIL');
    const queueResponse = await apiClient.getQueue();
    ErrorLogger.info(`Queue found: ${queueResponse.id}`, 'QUEUE_DETAIL');
    ErrorLogger.info(`Queue items count: ${queueResponse.items.length}`, 'QUEUE_DETAIL');
    if (queueResponse.items.length > 0) {
      ErrorLogger.info(
        `First item id: ${queueResponse.items[0]?.id}, contentId: ${queueResponse.items[0]?.contentId}`,
        'QUEUE_DETAIL'
      );
      ErrorLogger.info(`Processing ${queueResponse.items.length} queue items`, 'QUEUE_DETAIL');
    }

    // Transform queue items to ContentData for UI display
    // Note: API returns items with nested content, transform each to ContentData
    const transformedItems: ContentData[] = queueResponse.items.map((item) => {
      const content = item.content;

      // Extract type with fallback chain (avoid chained ?? operator)
      const contentType = content.type ?? content.contentType;
      const finalType = (contentType ?? 'ARTICLE') as 'ARTICLE' | 'BOOK' | 'PAPER' | 'ESSAY' | 'BLOG' | 'MAGAZINE' | 'NEWSPAPER' | 'OTHER';

      // Extract URL with fallback
      const contentUrl = content.url ?? content.contentUrl;

      // Extract cover image with fallback
      const contentCoverImage = content.coverImage ?? content.thumbnailUrl;

      // Normalize domain
      const normalizedDomain = typeof content.domain === 'string' ?
        { id: '', name: content.domain } :
        content.domain ?? null;

      return toContentData(
        {
          id: content.id,
          title: content.title,
          type: finalType,
          description: content.description ?? null,
          url: contentUrl ?? null,
          coverImage: contentCoverImage ?? null,
          author: content.author ? { name: content.author.name, id: content.author.id ?? '' } : null,
          domain: normalizedDomain,
          readingTime: null,
          createdAt: item.addedAt,
          updatedAt: item.addedAt,
        },
        { wantToRead: true }
      );
    });

    setQueueData({
      id: queueResponse.id,
      userId: queueResponse.userId,
      createdAt: queueResponse.createdAt,
      items: transformedItems,
      itemCount: queueResponse.itemCount,
      isOwner: queueResponse.isOwner,
    });
    setLoading(false);
    ErrorLogger.info('fetchData completed', 'QUEUE_DETAIL');
  };

  // Check if current user is the owner
  const isOwner = createMemo(() => {
    const queue = queueData();
    const user = currentUser();
    return !!(queue && user && queue.userId === user.id);
  });

  return {
    queueData,
    loading,
    error,
    currentUser,
    isOwner,
    fetchData,
    setError,
    setLoading,
  };
}
