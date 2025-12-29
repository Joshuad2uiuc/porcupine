import { createSignal, createMemo } from 'solid-js';

import {
  useFocusedLibraryItemId,
  useFocusedLibraryItemActions
} from '../../../shared/stores/contentStore';

import type { TransformedLibraryItem } from './libraryApiHelpers';

/**
 * Custom hook for managing library item focus state
 */
export function useLibraryFocus(libraryItems: () => TransformedLibraryItem[]) {
  const focusedLibraryItemActions = useFocusedLibraryItemActions();
  const focusedItemId = useFocusedLibraryItemId();

  // Get focused item from the current library data
  const focusedItem = createMemo(() => {
    const id = focusedItemId();
    const items = libraryItems();
    if (!id) {
      return null;
    }
    const found = items.find(item => item.id === id);
    return found ?? null;
  });

  // Local state for persistent focus and hover
  const [persistentFocusId, setPersistentFocusId] = createSignal<string | null>(null);
  const [hoveredItem, setHoveredItem] = createSignal<number | null>(null);

  // Handle hover - sets temporary focus only if no persistent focus
  const handleHoverItem = (idx: number | null) => {
    setHoveredItem(idx);
    const persistentId = persistentFocusId();

    if (idx !== null) {
      if (!persistentId) {
        const items = libraryItems();
        const item = items.at(idx) ?? null;
        if (item?.id) {
          focusedLibraryItemActions().setFocusedLibraryItem(String(item.id));
        }
      }
    } else {
      if (persistentId) {
        focusedLibraryItemActions().setFocusedLibraryItem(persistentId);
      } else {
        focusedLibraryItemActions().clearFocusedLibraryItem();
      }
    }
  };

  // Handle click - sets persistent focus
  const handleClickItem = (itemId: string | null) => {
    if (!itemId) {return;}
    setPersistentFocusId(itemId);
    focusedLibraryItemActions().setFocusedLibraryItem(itemId);
  };

  // Clear focus
  const clearFocus = () => {
    setPersistentFocusId(null);
    focusedLibraryItemActions().clearFocusedLibraryItem();
  };

  return {
    focusedItemId,
    focusedItem,
    hoveredItem,
    handleHoverItem,
    handleClickItem,
    clearFocus
  };
}
