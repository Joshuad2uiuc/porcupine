/**
 * useUserCurrentlyReading Hook
 *
 * Hook for fetching a specific user's currently reading content.
 * Uses the same transformation logic as useCurrentlyReading for consistency.
 *
 * Use cases:
 * - Viewing another user's profile "Currently Reading" tab
 * - Can also be used for current user (pass their userId)
 */

import type { ReadingStatus } from '@prisma/client';
import { createSignal, createMemo, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import type { ContentData } from '../types/content';
import { ErrorLogger } from '../utils/errorHandling';
import { toContentData } from '../utils/toContentData';

/**
 * Result interface for user currently reading hook
 */
export interface UserCurrentlyReadingResult {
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

  /** Total count of items */
  total: () => number;
}

interface StatusItemContent {
  id: string;
  title: string;
  type?: string;
  contentType?: string;
  description?: string | null;
  url?: string | null;
  contentUrl?: string | null;
  coverImage?: string | null;
  thumbnailUrl?: string | null;
  author?: { name: string; id?: string } | null;
  domain?: string | { id: string; name: string } | null;
}

interface StatusItemInput {
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  content?: StatusItemContent;
}

/**
 * Transform status item to ContentData.
 */
function transformStatusItem(item: StatusItemInput): ContentData | null {
  // Skip items without content
  if (!item.content) {
    return null;
  }

  const content = item.content;
  const status = item.status as ReadingStatus;
  const updatedAt = typeof item.updatedAt === 'string' ? item.updatedAt : item.updatedAt.toISOString();
  const createdAt = typeof item.createdAt === 'string' ? item.createdAt : item.createdAt.toISOString();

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
      createdAt,
      updatedAt,
    },
    {
      inLibrary: true,
      hasRead: status === 'COMPLETED',
      wantToRead: status === 'NONE',
      readingStatus: status,
    }
  );
}

/**
 * Hook for fetching a user's currently reading content.
 *
 * @param userId - The user ID to fetch currently reading for
 * @returns UserCurrentlyReadingResult with items, loading, error, refetch
 *
 * @example
 * ```typescript
 * // Fetch another user's currently reading
 * const { items, loading } = useUserCurrentlyReading(userId);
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
export function useUserCurrentlyReading(userId: string): UserCurrentlyReadingResult {
  const [items, setItems] = createSignal<ContentData[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [total, setTotal] = createSignal(0);

  const isEmpty = createMemo(() => items().length === 0);

  /**
   * Fetch currently reading data for the user
   */
  const fetchData = async(): Promise<void> => {
    if (loading() && items().length > 0) {
      // Already loading with data, skip
      return;
    }

    setLoading(true);
    setError(null);

    apiClient
      .getUserCurrentlyReading(userId)
      .then((response) => {
        // Transform status items to ContentData, filtering out items without content
        const contentItems = response.statuses
          .map((item) => transformStatusItem(item as unknown as StatusItemInput))
          .filter((item): item is ContentData => item !== null);

        // Sort by updatedAt descending (most recent first)
        // Note: we stored updatedAt in the transformation, but ContentData doesn't expose it
        // For now, use the order returned by the API (already sorted server-side)

        setItems(contentItems);
        setTotal(response.total);
        setLoading(false);
      })
      .catch((error_: unknown) => {
        const errorMessage = error_ instanceof Error ? error_.message : 'Failed to fetch currently reading';
        // Log error for debugging/monitoring
        ErrorLogger.error(
          errorMessage,
          'useUserCurrentlyReading',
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
