/**
 * useListItems Hook
 *
 * Specialized hook for fetching list items for a specific list.
 * Uses the generic useContentList hook with list-specific configuration.
 * Supports reactive list ID for dynamic list switching.
 */

import { createEffect, on } from 'solid-js';

import { apiClient } from '../../api/client';
import { fromRawCollectionItems } from '../utils/toContentData';
import type { RawCollectionItem } from '../utils/toContentData';

import { useContentList } from './useContentList';
import type { ContentListResult } from './useContentList';

/**
 * List API response shape.
 */
interface ListResponse {
  id: string;
  name: string;
  isPublic: boolean;
  itemCount?: number;
  items?: RawCollectionItem[];
}

/**
 * Extended result for list items with list-specific metadata
 */
export interface ListItemsResult extends ContentListResult {
  /** Total count of items in list */
  itemCount: () => number;
  /** List name (if available from response) */
  listName: () => string;
  /** Whether the list is public */
  isPublic: () => boolean;
}

/**
 * Hook for fetching and managing items for a specific list.
 *
 * The listId parameter is a signal accessor, enabling reactive refetching
 * when the list ID changes (e.g., when navigating between lists).
 *
 * @param listId - Accessor for the list ID (reactive)
 * @returns ListItemsResult with items, loading, error, refetch, and list metadata
 *
 * @example
 * ```typescript
 * // With reactive list ID
 * const [selectedListId, setSelectedListId] = createSignal('list-123');
 * const { items, loading, error, refetch } = useListItems(selectedListId);
 *
 * // Changing the list ID will automatically refetch
 * setSelectedListId('list-456');
 * ```
 *
 * @example
 * ```typescript
 * // With static list ID from props
 * const { items, loading } = useListItems(() => props.listId);
 * ```
 */
export function useListItems(listId: () => string): ListItemsResult {
  const result = useContentList<ListResponse>({
    fetcher: () => apiClient.getList(listId()) as Promise<ListResponse>,
    // Use shared transformer - list items have no special UI state by default
    transform: (data) => fromRawCollectionItems(data.items ?? []),
    // Don't fetch immediately - we'll handle it with createEffect for reactivity
    immediate: false,
  });

  // Refetch when listId changes
  createEffect(
    on(
      listId,
      (id) => {
        if (id) {
          // eslint-disable-next-line no-void
          void result.refetch();
        }
      },
      { defer: false }
    )
  );

  // Extract list-specific metadata from raw response
  const itemCount = () => {
    const data = result.rawData() as ListResponse | null;
    // eslint-disable-next-line no-undefined
    if (data?.itemCount !== undefined) {
      return data.itemCount;
    }
    return data?.items?.length ?? result.items().length;
  };

  const listName = () => {
    const data = result.rawData() as ListResponse | null;
    return data?.name ?? '';
  };

  const isPublic = () => {
    const data = result.rawData() as ListResponse | null;
    return data?.isPublic ?? false;
  };

  return {
    ...result,
    itemCount,
    listName,
    isPublic,
  };
}
