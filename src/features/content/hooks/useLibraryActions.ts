import { apiClient } from '../../../api/client';
import { useLibraryActions as useLibraryStoreActions } from '../../../shared/stores/contentStore';
import type { LibraryItem } from '../../../shared/types';
import type { ContentData } from '../../../shared/types/content';
import { performOptimisticUpdate } from '../../../shared/utils/optimisticUpdate';

import type { ContentStateHook } from './useContentStateRegistry';

export function useLibraryActions(
  item: () => ContentData,
  state: ContentStateHook,
  onLibraryRefresh?: () => void
) {
  const libraryActions = useLibraryStoreActions();

  const handleLibraryToggle = async() => {
    if (state.isLoadingLibrary()) {return;}

    const currentItem = item();
    const wasInLibrary = state.inLibrary() ?? false;
    state.setIsLoadingLibrary(true);

    const { success, result } = await performOptimisticUpdate({
      optimisticUpdate: () => {
        state.setInLibrary(!wasInLibrary);

        if (wasInLibrary) {
          libraryActions().removeFromLibrary(currentItem.id);
        } else {
          const transformedItem = {
            ...currentItem,
            userId: 'temp-user-id',
            inLibrary: true,
            addedToLibraryAt: new Date().toISOString(),
            contentId: currentItem.id,
            addedAt: new Date().toISOString(),
            content: currentItem,
          } as unknown as LibraryItem;
          libraryActions().addToLibrary(transformedItem);
        }
      },

      apiCall: async() => {
        if (wasInLibrary) {
          await apiClient.removeFromLibrary(currentItem.id);
          return 'removed';
        } else {
          const [currentUser, libraryItem] = await Promise.all([
            apiClient.getCurrentUser(),
            apiClient.addToLibrary(currentItem.id),
          ]);

          const transformedItem = {
            ...currentItem,
            userId: currentUser.id,
            inLibrary: true,
            addedToLibraryAt: libraryItem.addedAt,
            contentId: libraryItem.contentId,
            addedAt: libraryItem.addedAt,
            content: currentItem,
          } as unknown as LibraryItem;

          libraryActions().removeFromLibrary(currentItem.id);
          libraryActions().addToLibrary(transformedItem);
          return 'added';
        }
      },

      onSuccess: () => {
        onLibraryRefresh?.();
      },

      onError: () => {
        // Revert optimistic update on failure
        state.setInLibrary(wasInLibrary);
        if (wasInLibrary) {
          // Was in library, we optimistically removed it, restore it
          const transformedItem = {
            ...currentItem,
            userId: 'temp-user-id',
            inLibrary: true,
            addedToLibraryAt: new Date().toISOString(),
            contentId: currentItem.id,
            addedAt: new Date().toISOString(),
            content: currentItem,
          } as unknown as LibraryItem;
          libraryActions().addToLibrary(transformedItem);
        } else {
          // Wasn't in library, we optimistically added it, remove it
          libraryActions().removeFromLibrary(currentItem.id);
        }
      },

      onFinally: () => {
        state.setIsLoadingLibrary(false);
      },
    });

    if (!success) {
      return { success: false, message: 'Failed to update library' };
    }
    return { success: true, message: result === 'removed' ? 'Removed from library' : 'Added to library' };
  };

  return { handleLibraryToggle };
}
