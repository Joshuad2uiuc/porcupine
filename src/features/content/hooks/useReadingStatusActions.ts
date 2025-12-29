import { apiClient } from '../../../api/client';
import { useReadingStatusActions as useReadingStatusStoreActions } from '../../../shared/stores/contentStore';
import type { ContentData, ReadingStatus } from '../../../shared/types/content';

import type { ContentStateHook } from './useContentStateRegistry';

interface OptimisticUpdateConfig<T = unknown> {
  optimisticUpdate: () => void;
  apiCall: () => Promise<T>;
  onSuccess?: (result: T) => void | Promise<void>;
  onError?: () => void;
  onFinally?: () => void;
}

const performOptimisticUpdate = async <T>({
  optimisticUpdate,
  apiCall,
  onSuccess,
  onError,
  onFinally,
}: OptimisticUpdateConfig<T>): Promise<{ success: boolean; result?: T }> => {
  optimisticUpdate();

  const executeApiCall = (): Promise<{ success: boolean; result?: T }> => {
    return apiCall()
      .then(async(result) => {
        await onSuccess?.(result);
        return { success: true as const, result };
      })
      .catch(() => {
        onError?.();
        return { success: false as const };
      })
      .finally(() => {
        onFinally?.();
      });
  };

  return executeApiCall();
};

export function useReadingStatusActions(
  item: () => ContentData,
  state: ContentStateHook,
  onReadingStatusRefresh?: () => void
) {
  const readingStatusActions = useReadingStatusStoreActions();

  const handleReadingStatusUpdate = async(status: ReadingStatus) => {
    if (state.isLoadingReadingStatus()) {
      return { success: false, message: 'Already updating' };
    }

    const currentItem = item();
    const previousStatus = state.readingStatus();

    state.setIsLoadingReadingStatus(true);

    const { success } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.setReadingStatus(status);
        state.setShowReadingStatusDropdown(false);
        readingStatusActions().updateReadingStatusItem(currentItem.id, status);
      },
      apiCall: () => {
        return apiClient.updateUserContentStatus(currentItem.id, status);
      },
      onSuccess: async() => {
        const isMovingToCurrentlyReading = (status === 'READING' || status === 'PAUSED');
        const isMovingFromCurrentlyReading = (previousStatus === 'READING' || previousStatus === 'PAUSED');

        if (isMovingToCurrentlyReading && !isMovingFromCurrentlyReading) {
          const currentUser = await apiClient.getCurrentUser();
          await readingStatusActions().loadReadingStatus(currentUser.id);
        }
        else if (!isMovingToCurrentlyReading && isMovingFromCurrentlyReading) {
          readingStatusActions().removeReadingStatusItem(currentItem.id);
        }

        onReadingStatusRefresh?.();
      },
      onError: () => {
        // Revert optimistic update on failure
        state.setReadingStatus(previousStatus);
        if (previousStatus) {
          readingStatusActions().updateReadingStatusItem(currentItem.id, previousStatus);
        }
      },
      onFinally: () => {
        state.setIsLoadingReadingStatus(false);
      },
    });

    if (!success) {
      return { success: false, message: 'Failed to update status' };
    }
    return { success: true, message: 'Status updated' };
  };

  return { handleReadingStatusUpdate };
}
