/**
 * useUserQueue Hook
 *
 * Hook for fetching a specific user's queue.
 * Uses the same transformation logic as useQueueItems for consistency.
 *
 * Use cases:
 * - Viewing another user's profile "Queue" tab
 * - Can also be used for current user (pass their userId)
 */

import { createSignal, createMemo, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import type { ContentData } from '../types/content';
import { ErrorLogger } from '../utils/errorHandling';
import { fromRawCollectionItems, type RawCollectionItem } from '../utils/toContentData';

/**
 * Result interface for user queue hook
 */
export interface UserQueueResult {
  /** Accessor for the transformed content items */
  items: () => ContentData[];

  /** Accessor for loading state */
  loading: () => boolean;

  /** Accessor for error message (null if no error) */
  error: () => string | null;

  /** Refetch the data from API */
  refetch: () => Promise<void>;

  /** Accessor for checking if items list is empty */
  isEmpty: () => boolean;

  /** Total count of items in queue */
  itemCount: () => number;

  /** Queue name */
  queueName: () => string;
}

/**
 * Hook for fetching a user's queue.
 *
 * @param userId - The user ID to fetch queue for
 * @returns UserQueueResult with items, loading, error, refetch
 *
 * @example
 * ```typescript
 * // Fetch another user's queue
 * const { items, loading, itemCount } = useUserQueue(userId);
 *
 * return (
 *   <Show when={!loading()}>
 *     <For each={items()}>
 *       {(item) => <Content item={item} />}
 *     </For>
 *   </Show>
 * );
 * ```
 */
export function useUserQueue(userId: string): UserQueueResult {
  const [items, setItems] = createSignal<ContentData[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [itemCount, setItemCount] = createSignal(0);
  const [queueName, setQueueName] = createSignal('Reading Queue');

  const isEmpty = createMemo(() => items().length === 0);

  /**
   * Fetch queue data for the user
   */
  const fetchData = async(): Promise<void> => {
    if (loading() && items().length > 0) {
      // Already loading with data, skip
      return;
    }

    setLoading(true);
    setError(null);

    apiClient
      .getUserQueueById(userId)
      .then((response) => {
        // Transform queue items to ContentData using shared transformer
        const contentItems = fromRawCollectionItems(
          response.items as unknown as RawCollectionItem[],
          { wantToRead: true }
        );

        setItems(contentItems);
        setItemCount(response.itemCount);
        // Queues don't have names in the API response, use default
        setQueueName('Reading Queue');
        setLoading(false);
      })
      .catch((error_: unknown) => {
        const errorMessage = error_ instanceof Error ? error_.message : 'Failed to fetch queue';
        // Log error for debugging/monitoring
        ErrorLogger.error(
          errorMessage,
          'useUserQueue',
          error_ instanceof Error ? error_ : undefined // eslint-disable-line no-undefined
        );
        setError(errorMessage);
        setLoading(false);
      });
  };

  // Fetch on mount
  onMount(() => {
    // eslint-disable-next-line no-void
    void fetchData();
  });

  return {
    items,
    loading,
    error,
    refetch: fetchData,
    isEmpty,
    itemCount,
    queueName,
  };
}
