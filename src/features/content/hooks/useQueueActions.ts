import { apiClient } from '../../../api/client';
import { useQueueActions as useQueueStoreActions } from '../../../shared/stores/contentStore';
import type { QueueItem } from '../../../shared/types';
import type { ContentData } from '../../../shared/types/content';
import { performOptimisticUpdate } from '../../../shared/utils/optimisticUpdate';

import type { ContentStateHook } from './useContentStateRegistry';

// Handler for toggling queue status
function createQueueToggleHandler(
  item: () => ContentData,
  state: ContentStateHook,
  queueActions: ReturnType<typeof useQueueStoreActions>,
  onQueueRefresh?: () => void
) {
  return async() => {
    if (state.isLoadingQueue()) {return;}

    const currentItem = item();
    const wasInQueue = state.wantToRead() ?? false;
    state.setIsLoadingQueue(true);

    const { success, result } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.setWantToRead(!wasInQueue);
        // Update Zustand store
        if (wasInQueue) {
          queueActions().removeFromQueue(currentItem.id);
        } else {
          queueActions().addToQueue({
            ...currentItem,
            id: `temp-${Date.now()}`,
            contentId: currentItem.id,
            position: 'a0',
            addedAt: new Date().toISOString(),
            content: currentItem,
          } as unknown as QueueItem);
        }
      },
      apiCall: async() => {
        if (wasInQueue) {
          await apiClient.removeFromQueue(currentItem.id);
          return 'removed';
        }
        await apiClient.addToQueue(currentItem.id);
        return 'added';
      },
      onSuccess: () => onQueueRefresh?.(),
      onError: () => {
        state.setWantToRead(wasInQueue);
        // Rollback Zustand store on error
        if (wasInQueue) {
          // Re-add to queue on error (we removed it optimistically)
          queueActions().addToQueue({
            ...currentItem,
            id: `temp-${Date.now()}`,
            contentId: currentItem.id,
            position: 'a0',
            addedAt: new Date().toISOString(),
            content: currentItem,
          } as unknown as QueueItem);
        } else {
          // Remove from queue on error (we added it optimistically)
          queueActions().removeFromQueue(currentItem.id);
        }
      },
      onFinally: () => state.setIsLoadingQueue(false),
    });

    if (!success) {return { success: false, message: 'Failed to update queue' };}
    return { success, message: result === 'removed' ? 'Removed from queue' : 'Added to queue' };
  };
}

// Handler for adding to queue
function createAddToQueueHandler(
  item: () => ContentData,
  state: ContentStateHook,
  queueActions: ReturnType<typeof useQueueStoreActions>,
  onQueueRefresh?: () => void
) {
  return async() => {
    if (state.isLoadingQueue()) {return;}

    const currentItem = item();
    state.setIsLoadingQueue(true);

    const { success } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.setWantToRead(true);
        queueActions().addToQueue({
          ...currentItem,
          id: `temp-${Date.now()}`,
          contentId: currentItem.id,
          position: 'a0',
          addedAt: new Date().toISOString(),
          content: currentItem,
        } as unknown as QueueItem);
      },
      apiCall: () => apiClient.addToQueue(currentItem.id),
      onSuccess: () => onQueueRefresh?.(),
      onError: () => {
        state.setWantToRead(false);
        queueActions().removeFromQueue(currentItem.id);
      },
      onFinally: () => state.setIsLoadingQueue(false),
    });

    if (!success) {return { success: false, message: 'Failed to add to queue' };}
    return { success: true, message: 'Added to queue' };
  };
}

// Handler for removing from queue
function createRemoveFromQueueHandler(
  item: () => ContentData,
  state: ContentStateHook,
  queueActions: ReturnType<typeof useQueueStoreActions>,
  onQueueRefresh?: () => void
) {
  return async() => {
    if (state.isLoadingQueue()) {return;}

    const currentItem = item();
    state.setIsLoadingQueue(true);

    const { success } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.setWantToRead(false);
        queueActions().removeFromQueue(currentItem.id);
      },
      apiCall: async() => {
        await apiClient.removeFromQueue(currentItem.id);
        return 'removed';
      },
      onSuccess: () => onQueueRefresh?.(),
      onError: () => state.setWantToRead(true),
      onFinally: () => state.setIsLoadingQueue(false),
    });

    if (!success) {return { success: false, message: 'Failed to remove from queue' };}
    return { success: true, message: 'Removed from queue' };
  };
}

export function useQueueActions(
  item: () => ContentData,
  state: ContentStateHook,
  onQueueRefresh?: () => void
) {
  const queueActions = useQueueStoreActions();

  return {
    handleQueueToggle: createQueueToggleHandler(item, state, queueActions, onQueueRefresh),
    handleAddToQueue: createAddToQueueHandler(item, state, queueActions, onQueueRefresh),
    handleRemoveFromQueue: createRemoveFromQueueHandler(item, state, queueActions, onQueueRefresh),
  };
}
