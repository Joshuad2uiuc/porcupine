/**
 * useContentList Hook
 *
 * A generic hook for fetching and transforming content lists.
 * Provides a unified interface for loading content data from various sources
 * (queue, lists, reading history, etc.) and transforming them to ContentData.
 *
 * Uses SolidJS signals for fine-grained reactivity.
 */

import { createSignal, createMemo, onMount } from 'solid-js';

import type { ContentData } from '../types/content';
import { ErrorLogger } from '../utils/errorHandling';
import { deduplicateById } from '../utils/toContentData';

/**
 * Options for configuring the content list hook
 */
export interface ContentListOptions<T> {
  /** Async function to fetch data from API */
  fetcher: () => Promise<T>;

  /** Transform API response data to ContentData array */
  transform: (data: T) => ContentData[];

  /** Whether to fetch immediately on mount (default: true) */
  immediate?: boolean;

  /** Deduplicate items by content ID (default: false) */
  deduplicate?: boolean;

  /** Sort function for items after transformation */
  sortBy?: (a: ContentData, b: ContentData) => number;
}

/**
 * Result interface returned by useContentList
 */
export interface ContentListResult {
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

  /** Raw response data (for access to metadata not in ContentData) */
  rawData: () => unknown | null;
}

/**
 * Generic hook for fetching and transforming content lists.
 *
 * @param options - Configuration options for the hook
 * @returns ContentListResult with items, loading, error, and refetch
 *
 * @example
 * ```typescript
 * const { items, loading, error, refetch } = useContentList({
 *   fetcher: () => apiClient.getQueue(),
 *   transform: (data) => data.items.map(item => toContentData(item.content)),
 * });
 * ```
 */
export function useContentList<T>(options: ContentListOptions<T>): ContentListResult {
  const [items, setItems] = createSignal<ContentData[]>([]);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [rawData, setRawData] = createSignal<unknown | null>(null);

  // Derived state for isEmpty check
  const isEmpty = createMemo(() => items().length === 0);

  /**
   * Fetch data from the API and transform it
   */
  const fetchData = async(): Promise<void> => {
    // Don't start a new fetch if already loading
    if (loading()) {
      return;
    }

    setLoading(true);
    setError(null);

    options
      .fetcher()
      .then((data) => {
        setRawData(data as unknown);

        // Transform to ContentData array
        let transformedItems = options.transform(data);

        // Deduplicate if requested
        if (options.deduplicate) {
          transformedItems = deduplicateById(transformedItems);
        }

        // Sort if requested (in-place to avoid extra array allocation)
        if (options.sortBy) {
          transformedItems.sort(options.sortBy);
        }

        setItems(transformedItems);
        setLoading(false);
      })
      .catch((error_: unknown) => {
        const errorMessage = error_ instanceof Error ? error_.message : 'Failed to fetch content';
        // Log error for debugging/monitoring
        ErrorLogger.error(
          errorMessage,
          'useContentList',
          error_ instanceof Error ? error_ : undefined // eslint-disable-line no-undefined
        );
        setError(errorMessage);
        setLoading(false);
      });
  };

  // Auto-fetch on mount if immediate is true (default)
  if (options.immediate !== false) {
    onMount(() => {
      // eslint-disable-next-line no-void
      void fetchData();
    });
  }

  return {
    items,
    loading,
    error,
    refetch: fetchData,
    isEmpty,
    rawData,
  };
}
