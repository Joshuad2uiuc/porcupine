/**
 * UI Actions for Content Store
 *
 * Actions related to UI state management including:
 * - Focused items
 * - UI-specific state that doesn't belong to other domains
 */

type WritableDraft<T> = T;

export interface UIActions {
  setFocusedLibraryItem: (contentId: string | null) => void;
  clearFocusedLibraryItem: () => void;
}

interface UIStoreState {
  focusedLibraryItemId: string | null;
}

export function createUIActions(
  set: (fn: (state: WritableDraft<UIStoreState>) => void) => void
): UIActions {
  return {
    setFocusedLibraryItem: (contentId) => set((state) => {
      state.focusedLibraryItemId = contentId;
    }),

    clearFocusedLibraryItem: () => set((state) => {
      state.focusedLibraryItemId = null;
    }),
  };
}