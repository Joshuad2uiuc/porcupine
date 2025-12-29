/**
 * List Actions for Content Store
 *
 * Actions related to reading list management including:
 * - Managing lists and list items
 * - List state management (loading, errors)
 * - List item reordering
 * - List sharing capabilities
 * - Async operations for loading list data
 */

import type { List, ListItem, ListState } from '../../types';

type WritableDraft<T> = T;

type PartialWithNull<T> = {
  [P in keyof T]?: T[P] extends null ? null : T[P] | null;
};

export interface ListActions {
  setLists: (lists: List[]) => void;
  addList: (list: List) => void;
  updateList: (listId: string, updates: PartialWithNull<List>) => void;
  removeList: (listId: string) => void;
  setActiveList: (list: List | null) => void;
  setListItems: (items: ListItem[]) => void;
  addToList: (item: ListItem) => void;
  removeFromList: (contentId: string) => void;
  setListItemsOrder: (items: ListItem[]) => void;
  reorderListItems: (listId: string, fromIndex: number, toIndex: number) => Promise<void>;
  setListsLoading: (loading: boolean) => void;
  setListsError: (error: string | null) => void;
  setListItemsLoading: (loading: boolean) => void;
  setListItemsError: (error: string | null) => void;
  setListSharing: (sharing: PartialWithNull<ListState['sharing']>) => void;
  loadLists: () => Promise<void>;
  loadListItems: (listId: string) => Promise<void>;
}

interface ListStoreState {
  lists: ListState;
}

/**
 * Creates list CRUD actions (create, update, delete)
 */
function createListCrudActions(
  set: (fn: (state: WritableDraft<ListStoreState>) => void) => void
): Pick<ListActions, 'setLists' | 'addList' | 'updateList' | 'removeList' | 'setActiveList' |
  'setListsLoading' | 'setListsError' | 'setListSharing'> {
  return {
    setLists: (lists) => set((state) => {
      state.lists.data = lists;
      state.lists.loading = 'success';
      state.lists.error = null;
      state.lists.lastUpdated = new Date();
    }),

    addList: (list) => set((state) => {
      if (state.lists.data) {
        state.lists.data.unshift(list);
      } else {
        state.lists.data = [list];
      }
      state.lists.lastUpdated = new Date();
    }),

    updateList: (listId, updates) => set((state) => {
      if (state.lists.data) {
        const index = state.lists.data.findIndex((l: List) => l.id === listId);
        if (index !== -1 && index >= 0 && index < state.lists.data.length) {
          const existingList = state.lists.data.at(index);
          if (existingList) {
            Object.assign(existingList, updates);
            // eslint-disable-next-line security/detect-object-injection
            state.lists.data[index] = existingList;
          }
          state.lists.lastUpdated = new Date();
        }
      }
      if (state.lists.activeList?.id === listId) {
        Object.assign(state.lists.activeList, updates);
      }
    }),

    removeList: (listId) => set((state) => {
      if (state.lists.data) {
        state.lists.data = state.lists.data.filter((l: List) => l.id !== listId);
        state.lists.lastUpdated = new Date();
      }
      if (state.lists.activeList?.id === listId) {
        state.lists.activeList = null;
      }
    }),

    setActiveList: (list) => set((state) => {
      state.lists.activeList = list;
    }),

    setListsLoading: (loading) => set((state) => {
      state.lists.loading = loading ? 'loading' : 'idle';
    }),

    setListsError: (error) => set((state) => {
      state.lists.error = error;
      state.lists.loading = error ? 'error' : 'idle';
    }),

    setListSharing: (sharing) => set((state) => {
      Object.assign(state.lists.sharing, sharing);
    }),
  };
}

/**
 * Creates list item management actions
 */
function createListItemActions(
  set: (fn: (state: WritableDraft<ListStoreState>) => void) => void,
  get: () => ListStoreState
): Pick<ListActions, 'setListItems' | 'addToList' | 'removeFromList' | 'setListItemsOrder' |
  'reorderListItems' | 'setListItemsLoading' | 'setListItemsError'> {
  return {
    setListItems: (items) => set((state) => {
      state.lists.items.data = items;
      state.lists.items.loading = 'success';
      state.lists.items.error = null;
      state.lists.items.lastUpdated = new Date();
    }),

    addToList: (item) => set((state) => {
      if (state.lists.items.data) {
        state.lists.items.data.push(item);
      } else {
        state.lists.items.data = [item];
      }
      state.lists.items.lastUpdated = new Date();
    }),

    removeFromList: (contentId) => set((state) => {
      if (state.lists.items.data) {
        state.lists.items.data = state.lists.items.data.filter((i: ListItem) => i.contentId !== contentId);
        state.lists.items.lastUpdated = new Date();
      }
    }),

    setListItemsOrder: (items) => set((state) => {
      state.lists.items.data = items;
      state.lists.items.lastUpdated = new Date();
    }),

    setListItemsLoading: (loading) => set((state) => {
      state.lists.items.loading = loading ? 'loading' : 'idle';
    }),

    setListItemsError: (error) => set((state) => {
      state.lists.items.error = error;
      state.lists.items.loading = error ? 'error' : 'idle';
    }),

    // Drag and drop reordering for lists
    reorderListItems: async(listId: string, fromIndex: number, toIndex: number) => {
      // Optimistic update first
      set((state) => {
        if (state.lists.items.data) {
          const items = [...state.lists.items.data];
          const [movedItem] = items.splice(fromIndex, 1);
          if (movedItem) {
            items.splice(toIndex, 0, movedItem);
          }

          // Update order values
          items.forEach((item, index) => {
            if (typeof item === 'object' && 'order' in item) {
              item.order = index;
            }
          });

          state.lists.items.data = items;
        }
      });

      // Then sync with server
      const { apiClient } = await import('../../../api/client');
      const direction = fromIndex < toIndex ? 'down' : 'up';

      // Get the content ID of the item that was moved
      const items = get().lists.items.data;
      const movedItem = items?.at(toIndex);
      if (movedItem) {
        const contentId = movedItem.contentId?.toString();
        const itemId = contentId ?? movedItem.id?.toString();
        if (itemId) {
          await apiClient.reorderListItem(listId, itemId, direction);
        }
      }
    },
  };
}

/**
 * Creates async loading actions for lists
 */
function createListAsyncActions(
  set: (fn: (state: WritableDraft<ListStoreState>) => void) => void
): Pick<ListActions, 'loadLists' | 'loadListItems'> {
  return {
    // Async list operations
    loadLists: async() => {
      set((state) => {
        state.lists.loading = 'loading';
        state.lists.error = null;
      });

      // Import the lists service
      const { ListsService } = await import('../../../features/lists/services/listsService');
      const listsData = await ListsService.fetchLists();

      set((state) => {
        state.lists.data = listsData;
        state.lists.loading = 'success';
        state.lists.error = null;
        state.lists.lastUpdated = new Date();
      });
    },

    loadListItems: async(listId: string) => {
      set((state) => {
        state.lists.items.loading = 'loading';
        state.lists.items.error = null;
      });

      const { apiClient } = await import('../../../api/client');
      const currentUser = await apiClient.getCurrentUser();
      const listItems = await apiClient.getUserListItems(currentUser.id, listId);

      // Transform list items to include content data (similar to queue/library)
      const transformedItems: ListItem[] = listItems.map((item) => {
        const content = item.content as Record<string, unknown>;
        return {
          // Start with content fields
          id: content.id as string,
          title: content.title as string,
          description: content.description as string,
          type: content.type as string,
          url: content.url as string,
          coverImage: content.coverImage as string,
          createdAt: content.createdAt as string,
          updatedAt: content.updatedAt as string,
          author: content.author as { id: string; name: string },
          authors: content.authors as string[],
          domain: content.domain as { id: string; name: string },
          // Add list-specific metadata
          listId: item.listId,
          contentId: item.contentId,
          addedAt: item.addedAt,
          // Ensure we have content reference
          content: item.content
        } as ListItem;
      });

      set((state) => {
        state.lists.items.data = transformedItems;
        state.lists.items.loading = 'success';
        state.lists.items.error = null;
        state.lists.items.lastUpdated = new Date();
      });
    },
  };
}

/**
 * Main function to create all list actions
 * Combines all sub-action creators for a complete set of list actions
 */
export function createListActions(
  set: (fn: (state: WritableDraft<ListStoreState>) => void) => void,
  get: () => ListStoreState
): ListActions {
  return {
    ...createListCrudActions(set),
    ...createListItemActions(set, get),
    ...createListAsyncActions(set),
  };
}