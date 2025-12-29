/**
 * Optimistic Update Utility
 *
 * Provides a standardized pattern for optimistic UI updates with automatic rollback on failure.
 *
 * ARCHITECTURE:
 * - Immediately apply UI changes for responsive feel
 * - Make async API call in background
 * - Rollback changes if API call fails
 * - Provides consistent error handling across all action hooks
 *
 * USAGE:
 * ```typescript
 * import { performOptimisticUpdate } from '~/shared/utils/optimisticUpdate';
 *
 * const { success } = await performOptimisticUpdate({
 *   optimisticUpdate: () => store.addItem(item),
 *   apiCall: () => apiClient.addItem(item),
 *   onError: (error) => {
 *     console.error('API call failed:', error);
 *     store.removeItem(item.id);
 *   },
 *   onFinally: () => setLoading(false),
 * });
 * ```
 */

/**
 * Configuration for an optimistic update operation.
 */
export interface OptimisticUpdateConfig<T = unknown> {
  /**
   * Function to immediately update UI state.
   * Called synchronously before the API call.
   */
  optimisticUpdate: () => void;

  /**
   * Async API call to perform the actual operation.
   * Should return the result of the operation.
   */
  apiCall: () => Promise<T>;

  /**
   * Called on successful API response.
   * Use this to finalize state or trigger side effects.
   */
  onSuccess?: (result: T) => void | Promise<void>;

  /**
   * Called on API failure with the error that occurred.
   * IMPORTANT: Should rollback the optimistic changes made in optimisticUpdate.
   *
   * The error parameter provides context for debugging and logging.
   * It may be an Error object or any other value thrown by the API call.
   */
  onError?: (error: unknown) => void;

  /**
   * Called after API call completes (success or failure).
   * Use this for cleanup like resetting loading states.
   */
  onFinally?: () => void;
}

/**
 * Result of an optimistic update operation.
 */
export interface OptimisticUpdateResult<T> {
  /** Whether the API call succeeded */
  success: boolean;
  /** The result from the API call (only present on success) */
  result?: T;
}

/**
 * Execute an optimistic update with automatic rollback on failure.
 *
 * This provides a consistent pattern for:
 * 1. Immediately updating UI for responsiveness
 * 2. Making async API call
 * 3. Rolling back on failure
 * 4. Cleaning up loading states
 *
 * @param config - Configuration for the optimistic update
 * @returns Promise with success status and optional result
 *
 * @example
 * ```typescript
 * // Toggle item in queue with optimistic update
 * const { success, result } = await performOptimisticUpdate({
 *   optimisticUpdate: () => {
 *     state.setWantToRead(!wasInQueue);
 *     if (wasInQueue) {
 *       queueActions.removeFromQueue(item.id);
 *     } else {
 *       queueActions.addToQueue(tempItem);
 *     }
 *   },
 *   apiCall: async () => {
 *     if (wasInQueue) {
 *       await apiClient.removeFromQueue(item.id);
 *       return 'removed';
 *     }
 *     await apiClient.addToQueue(item.id);
 *     return 'added';
 *   },
 *   onSuccess: () => onRefresh?.(),
 *   onError: (error) => {
 *     // Log the error for debugging
 *     console.error('Queue update failed:', error);
 *     // Rollback
 *     state.setWantToRead(wasInQueue);
 *     if (wasInQueue) {
 *       queueActions.addToQueue(tempItem);
 *     } else {
 *       queueActions.removeFromQueue(item.id);
 *     }
 *   },
 *   onFinally: () => state.setIsLoading(false),
 * });
 *
 * if (!success) {
 *   return { success: false, message: 'Failed to update queue' };
 * }
 * return { success: true, message: result === 'removed' ? 'Removed' : 'Added' };
 * ```
 */
export async function performOptimisticUpdate<T>({
  optimisticUpdate,
  apiCall,
  onSuccess,
  onError,
  onFinally,
}: OptimisticUpdateConfig<T>): Promise<OptimisticUpdateResult<T>> {
  // Immediately apply optimistic update for responsive UI
  optimisticUpdate();

  return apiCall()
    .then(async(result) => {
      await onSuccess?.(result);
      return { success: true as const, result };
    })
    .catch((error: unknown) => {
      // Rollback on failure, passing error for debugging/logging
      onError?.(error);
      return { success: false as const };
    })
    .finally(() => {
      // Cleanup (e.g., reset loading states)
      onFinally?.();
    });
}

/**
 * Type helper for action handlers that use optimistic updates.
 * Standardizes the return type for action functions.
 */
export interface ActionResult {
  success: boolean;
  message: string;
}

/**
 * Create a standardized action result from an optimistic update result.
 *
 * @param result - The optimistic update result
 * @param successMessage - Message to return on success
 * @param errorMessage - Message to return on failure
 * @returns Standardized action result
 */
export function toActionResult(
  result: OptimisticUpdateResult<unknown>,
  successMessage: string,
  errorMessage: string
): ActionResult {
  return result.success ?
    { success: true, message: successMessage } :
    { success: false, message: errorMessage };
}
