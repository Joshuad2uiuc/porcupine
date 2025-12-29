/**
 * useCurrentlyReading Hook
 *
 * Convenience hook for fetching items currently being read or paused.
 * Wraps useReadingHistory with ['READING', 'PAUSED'] statuses.
 */

import { useReadingHistory } from './useReadingHistory';
import type { ReadingHistoryResult } from './useReadingHistory';

/**
 * Hook for fetching content the user is currently reading or has paused.
 *
 * This is a convenience wrapper around useReadingHistory that pre-configures
 * the statuses to ['READING', 'PAUSED'].
 *
 * @param options - Optional configuration (limit, offset)
 * @returns ReadingHistoryResult with items, loading, error, refetch
 *
 * @example
 * ```typescript
 * const { items, loading, isEmpty } = useCurrentlyReading();
 *
 * return (
 *   <Show when={!loading()}>
 *     <Show when={!isEmpty()} fallback={<EmptyState />}>
 *       <For each={items()}>
 *         {(item) => <Content item={item} />}
 *       </For>
 *     </Show>
 *   </Show>
 * );
 * ```
 */
export function useCurrentlyReading(options?: {
  limit?: number;
  offset?: number;
}): ReadingHistoryResult {
  return useReadingHistory(['READING', 'PAUSED'], options);
}
