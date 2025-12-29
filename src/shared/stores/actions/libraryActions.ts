/**
 * Library Actions for Content Store
 *
 * Actions related to user library management including:
 * - Managing library items (add, remove, update)
 * - Library state management (loading, errors)
 * - Library filtering, sorting, and statistics
 * - Async operations for loading library data
 */

import { apiClient } from '../../../api/client';
import type {
  LibraryItem,
  LibraryState,
  LibraryStatus,
  ContentType,
  SortState
} from '../../types';

type WritableDraft<T> = T;

type PartialWithNull<T> = {
  [P in keyof T]?: T[P] extends null ? null : T[P] | null;
};

export interface LibraryActions {
  setLibraryItems: (items: LibraryItem[]) => void;
  addToLibrary: (item: LibraryItem) => void;
  removeFromLibrary: (contentId: string) => void;
  setLibraryLoading: (loading: boolean) => void;
  setLibraryError: (error: string | null) => void;
  setLibraryFilters: (filters: PartialWithNull<LibraryState['filters']>) => void;
  setLibrarySort: (sort: PartialWithNull<SortState>) => void;
  updateLibraryStats: (stats: PartialWithNull<LibraryState['stats']>) => void;
  loadLibraryItems: (userId: string | null) => Promise<void>;
  refreshLibrary: (userId: string | null) => Promise<void>;

  // Filter and sort helpers
  filterLibraryByStatus: (status: LibraryStatus) => void;
  filterLibraryByType: (type: ContentType) => void;
  sortLibraryBy: (sortBy: 'title' | 'dateAdded' | 'status', sortOrder?: 'asc' | 'desc') => void;
  clearLibraryFilters: () => void;
  searchLibrary: (searchTerm: string) => void;
}

interface LibraryStoreState {
  library: LibraryState;
  focusedLibraryItemId: string | null;
}

/**
 * Creates CRUD actions for library operations
 * Handles basic operations like add, remove, update library items
 */
function createLibraryCrudActions(
  set: (fn: (state: WritableDraft<LibraryStoreState>) => void) => void
): Pick<
  LibraryActions,
  | 'setLibraryItems'
  | 'addToLibrary'
  | 'removeFromLibrary'
  | 'setLibraryLoading'
  | 'setLibraryError'
  | 'setLibraryFilters'
  | 'setLibrarySort'
  | 'updateLibraryStats'
> {
  return {
    setLibraryItems: (items) => set((state) => {
      state.library.data = items;
      state.library.loading = 'success';
      state.library.error = null;
      state.library.lastUpdated = new Date();

      // Update stats
      state.library.stats.total = items.length;
      // Reset counters
      state.library.stats.reading = 0;
      state.library.stats.completed = 0;
      state.library.stats.toRead = 0;

      // Count by status
      items.forEach(item => {
        switch (item.libraryStatus) {
          case 'READING':
            state.library.stats.reading += 1;
            break;
          case 'COMPLETED':
            state.library.stats.completed += 1;
            break;
          case 'PARTIALLY_READ':
            state.library.stats.toRead += 1;
            break;
        }
      });
    }),

    addToLibrary: (item) => set((state) => {
      if (state.library.data) {
        state.library.data.unshift(item);
      } else {
        state.library.data = [item];
      }
      state.library.stats.total += 1;
      switch (item.libraryStatus) {
        case 'READING':
          state.library.stats.reading += 1;
          break;
        case 'COMPLETED':
          state.library.stats.completed += 1;
          break;
        case 'PARTIALLY_READ':
          state.library.stats.toRead += 1;
          break;
      }
      state.library.lastUpdated = new Date();
    }),

    removeFromLibrary: (contentId) => set((state) => {
      if (state.library.data) {
        const item = state.library.data.find((i: LibraryItem) => i.contentId === contentId);
        if (item) {
          state.library.data = state.library.data.filter((i: LibraryItem) => i.contentId !== contentId);
          state.library.stats.total -= 1;
          switch (item.libraryStatus) {
            case 'READING':
              state.library.stats.reading -= 1;
              break;
            case 'COMPLETED':
              state.library.stats.completed -= 1;
              break;
            case 'PARTIALLY_READ':
              state.library.stats.toRead -= 1;
              break;
          }

          // Clear focused item if it was the one that got removed
          if (state.focusedLibraryItemId === contentId) {
            state.focusedLibraryItemId = null;
          }

          state.library.lastUpdated = new Date();
        }
      }
    }),

    setLibraryLoading: (loading) => set((state) => {
      state.library.loading = loading ? 'loading' : 'idle';
    }),

    setLibraryError: (error) => set((state) => {
      state.library.error = error;
      state.library.loading = error ? 'error' : 'idle';
    }),

    setLibraryFilters: (filters) => set((state) => {
      Object.assign(state.library.filters, filters);
    }),

    setLibrarySort: (sort) => set((state) => {
      Object.assign(state.library.sort, sort);
    }),

    updateLibraryStats: (stats) => set((state) => {
      Object.assign(state.library.stats, stats);
    }),
  };
}

/**
 * Creates async actions for library data loading
 * Handles API calls and data transformation
 */
function createLibraryAsyncActions(
  set: (fn: (state: WritableDraft<LibraryStoreState>) => void) => void,
  get: () => LibraryStoreState & { actions: { loadLibraryItems: (userId: string | null) => Promise<void> } }
): Pick<LibraryActions, 'loadLibraryItems' | 'refreshLibrary'> {
  return {
    loadLibraryItems: async(userId: string | null = null) => {
      // Set loading state
      set((state) => {
        state.library.loading = 'loading';
        state.library.error = null;
      });

      // Fetch library items
      const libraryItems = userId ?
        await apiClient.getUserLibraryItems(userId) :
        await apiClient.getLibrary();

      // Transform and set data - properly merge content fields with library metadata
      let itemsArray: unknown[];
      if (Array.isArray(libraryItems)) {
        itemsArray = libraryItems;
      } else if ('items' in libraryItems) {
        itemsArray = (libraryItems as { items: unknown[] }).items;
      } else {
        itemsArray = [];
      }
      const transformedItems: LibraryItem[] = itemsArray.map((item: unknown) => {
        const libraryItem = item as Record<string, unknown>;
        const content = libraryItem.content as Record<string, unknown>;
        return {
          // Start with content fields (this is what components expect)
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
          // Add library-specific metadata
          inLibrary: true,
          // Status comes from API transformation (joined from UserContentStatus)
          libraryStatus: (libraryItem.status ?? 'NONE') as LibraryStatus,
          addedToLibraryAt: libraryItem.addedAt as string,
          // Keep original library item fields
          contentId: libraryItem.contentId as string,
          userId: libraryItem.userId as string,
          addedAt: libraryItem.addedAt as string,
          // Ensure we have content reference
          content: libraryItem.content
        } as LibraryItem;
      });

      set((state) => {
        state.library.data = transformedItems;
        state.library.loading = 'success';
        state.library.error = null;
        state.library.lastUpdated = new Date();

        // Update stats
        state.library.stats.total = transformedItems.length;
      });
    },

    refreshLibrary: async(userId: string | null = null) => {
      // Alias for loadLibraryItems for convenience
      return get().actions.loadLibraryItems(userId);
    },
  };
}

/**
 * Creates filter and sort actions for library
 * Handles search, filtering by status/type, and sorting operations
 */
function createLibraryFilterSortActions(
  set: (fn: (state: WritableDraft<LibraryStoreState>) => void) => void
): Pick<
  LibraryActions,
  | 'filterLibraryByStatus'
  | 'filterLibraryByType'
  | 'sortLibraryBy'
  | 'clearLibraryFilters'
  | 'searchLibrary'
> {
  return {
    filterLibraryByStatus: (status: LibraryStatus) => set((state) => {
      state.library.filters.status = status;
    }),

    filterLibraryByType: (type: ContentType) => set((state) => {
      state.library.filters.type = type;
    }),

    sortLibraryBy: (sortBy: 'title' | 'dateAdded' | 'status', sortOrder: 'asc' | 'desc' = 'asc') => set((state) => {
      state.library.sort.sortBy = sortBy;
      state.library.sort.sortOrder = sortOrder;
    }),

    clearLibraryFilters: () => set((state) => {
      state.library.filters = {
        status: null,
        type: null,
        search: ''
      };
    }),

    searchLibrary: (searchTerm: string) => set((state) => {
      state.library.filters.search = searchTerm;
    }),
  };
}

/**
 * Main factory function that composes all library actions
 * Combines CRUD, async, and filter/sort actions into a single interface
 */
export function createLibraryActions(
  set: (fn: (state: WritableDraft<LibraryStoreState>) => void) => void,
  get: () => LibraryStoreState & { actions: { loadLibraryItems: (userId: string | null) => Promise<void> } }
): LibraryActions {
  return {
    ...createLibraryCrudActions(set),
    ...createLibraryAsyncActions(set, get),
    ...createLibraryFilterSortActions(set),
  };
}