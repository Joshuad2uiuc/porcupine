/**
 * useReadingHistory Hook
 *
 * Hook for fetching reading history for a user filtered by reading status(es).
 * Supports fetching multiple statuses in parallel and deduplicating results.
 *
 * Uses the library service's getAllContentStatuses endpoint.
 */

import type { ReadingStatus } from '@prisma/client';
import { createSignal, createMemo, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import type { ContentData } from '../types/content';
import { ErrorLogger } from '../utils/errorHandling';
import {
  fromStatusItemsWithTimestamp,
  deduplicateByUpdatedAt,
  stripTimestamps,
  type StatusItemInput,
  type ContentDataWithTimestamp,
} from '../utils/toContentData';

/**
 * Result interface for reading history hook
 */
export interface ReadingHistoryResult {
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

  /** Total count of items across all statuses */
  total: () => number;
}

/**
 * Hook for fetching reading history filtered by status(es).
 *
 * Fetches all specified statuses in parallel, deduplicates by content ID,
 * and sorts by updatedAt descending (most recent first).
 *
 * @param statuses - Array of ReadingStatus values to fetch
 * @param options - Optional configuration (limit, offset)
 * @returns ReadingHistoryResult with items, loading, error, refetch
 *
 * @example
 * ```typescript
 * // Fetch all completed items
 * const { items, loading } = useReadingHistory(['COMPLETED']);
 *
 * // Fetch items being read or paused
 * const { items, loading } = useReadingHistory(['READING', 'PAUSED']);
 * ```
 */
export function useReadingHistory(
  statuses: ReadingStatus[],
  options?: { limit?: number; offset?: number }
): ReadingHistoryResult {
  const [items, setItems] = createSignal<ContentData[]>([]);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [total, setTotal] = createSignal(0);

  const isEmpty = createMemo(() => items().length === 0);

  /**
   * Fetch data for all statuses in parallel
   */
  const fetchData = async(): Promise<void> => {
    if (loading() || statuses.length === 0) {
      return;
    }

    setLoading(true);
    setError(null);

    // Create fetch promises for each status
    const fetchPromises = statuses.map((status) =>
      apiClient.getAllUserContentStatuses(status, options?.limit, options?.offset)
    );

    Promise.all(fetchPromises)
      .then((results) => {
        // Combine all statuses into a single array using shared transformers
        const allItems: ContentDataWithTimestamp[] = [];
        let totalCount = 0;

        for (const result of results) {
          totalCount += result.total;
          const transformedItems = fromStatusItemsWithTimestamp(
            result.statuses as unknown as StatusItemInput[]
          );
          allItems.push(...transformedItems);
        }

        // Deduplicate by content ID (keeps most recent by updatedAt)
        const deduplicatedItems = deduplicateByUpdatedAt(allItems);

        // Sort by updatedAt descending (most recent first)
        deduplicatedItems.sort((a, b) => b._updatedAt.localeCompare(a._updatedAt));

        // Remove the _updatedAt field before setting state
        const contentItems = stripTimestamps(deduplicatedItems);

        setItems(contentItems);
        setTotal(totalCount);
        setLoading(false);
      })
      .catch((error_: unknown) => {
        const errorMessage = error_ instanceof Error ? error_.message : 'Failed to fetch reading history';
        // Log error for debugging/monitoring
        ErrorLogger.error(
          errorMessage,
          'useReadingHistory',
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
    total,
  };
}
