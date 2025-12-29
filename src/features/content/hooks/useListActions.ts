import { apiClient } from '../../../api/client';
import { useListActions as useListStoreActions } from '../../../shared/stores/contentStore';
import type { ListItem } from '../../../shared/types';
import type { ContentData } from '../../../shared/types/content';
import { performOptimisticUpdate } from '../../../shared/utils/optimisticUpdate';

import type { ContentStateHook } from './useContentStateRegistry';

export function useListActions(
  item: () => ContentData,
  state: ContentStateHook,
  onListRefresh?: () => void
) {
  const listActions = useListStoreActions();

  const handleAddToList = async(listId: string) => {
    if (state.isLoadingList()) {return;}

    const currentItem = item();
    state.setIsLoadingList(true);

    const { success } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.addToListMembership(listId);
        state.setShowListDropdown(false);

        listActions().addToList({
          ...currentItem,
          id: `temp-${Date.now()}`,
          contentId: currentItem.id,
          listId: listId,
          order: 0,
          addedAt: new Date().toISOString(),
          content: currentItem,
        } as unknown as ListItem);
      },
      apiCall: () => apiClient.addToList(listId, currentItem.id),
      onSuccess: () => {
        onListRefresh?.();
      },
      onError: () => {
        // Revert optimistic update on failure
        state.removeFromListMembership(listId);
        listActions().removeFromList(currentItem.id);
      },
      onFinally: () => {
        state.setIsLoadingList(false);
      },
    });

    if (!success) {
      return { success: false, message: 'Failed to add to list' };
    }
    return { success: true, message: 'Added to list' };
  };

  const handleRemoveFromList = async(listId: string) => {
    if (state.isLoadingList()) {return;}

    const currentItem = item();
    state.setIsLoadingList(true);

    const { success } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.removeFromListMembership(listId);
        state.setShowListDropdown(false);
        listActions().removeFromList(currentItem.id);
      },
      apiCall: () => apiClient.removeFromList(listId, currentItem.id),
      onSuccess: () => {
        onListRefresh?.();
      },
      onError: () => {
        // Revert optimistic update on failure
        state.addToListMembership(listId);
      },
      onFinally: () => {
        state.setIsLoadingList(false);
      },
    });

    if (!success) {
      return { success: false, message: 'Failed to remove from list' };
    }
    return { success: true, message: 'Removed from list' };
  };

  return { handleAddToList, handleRemoveFromList };
}
