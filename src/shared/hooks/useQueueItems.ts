/**
 * useQueueItems Hook
 *
 * Specialized hook for fetching queue items for the current user.
 * Uses the generic useContentList hook with queue-specific configuration.
 */

import { apiClient } from '../../api/client';
import { fromRawCollectionItems } from '../utils/toContentData';
import type { RawCollectionItem } from '../utils/toContentData';

import { useContentList } from './useContentList';
import type { ContentListResult } from './useContentList';

/**
 * Queue API response shape.
 */
interface QueueResponse {
  id: string;
  userId?: string;
  name?: string;
  isOwner?: boolean;
  itemCount?: number;
  items?: RawCollectionItem[];
}

/**
 * Extended result for queue items with queue-specific metadata
 */
export interface QueueItemsResult extends ContentListResult {
  /** Total count of items in queue */
  itemCount: () => number;
  /** Whether the current user owns this queue */
  isOwner: () => boolean;
}

/**
 * Hook for fetching and managing queue items for the current user.
 *
 * @returns QueueItemsResult with items, loading, error, refetch, and queue metadata
 *
 * @example
 * ```typescript
 * const { items, loading, error, refetch, itemCount } = useQueueItems();
 *
 * return (
 *   <Show when={!loading()} fallback={<Loading />}>
 *     <For each={items()}>
 *       {(item) => <Content item={item} />}
 *     </For>
 *   </Show>
 * );
 * ```
 */
export function useQueueItems(): QueueItemsResult {
  const result = useContentList<QueueResponse>({
    fetcher: () => apiClient.getQueue() as Promise<QueueResponse>,
    // Use shared transformer with queue-specific UI state
    transform: (data) => fromRawCollectionItems(data.items ?? [], { wantToRead: true }),
  });

  // Extract queue-specific metadata from raw response
  const itemCount = () => {
    const data = result.rawData() as QueueResponse | null;
    // eslint-disable-next-line no-undefined
    if (data?.itemCount !== undefined) {
      return data.itemCount;
    }
    return data?.items?.length ?? result.items().length;
  };

  const isOwner = () => {
    const data = result.rawData() as QueueResponse | null;
    // Default to true if not specified (own queue)
    return data?.isOwner !== false;
  };

  return {
    ...result,
    itemCount,
    isOwner,
  };
}
