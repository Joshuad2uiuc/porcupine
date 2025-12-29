/**
 * Unified Content State Management Store
 *
 * This is the main content store that manages all content-related state including:
 * - Content catalog (articles, books, papers, etc.)
 * - User library (reading status, progress, etc.)
 * - Reading queues (to-read lists with ordering)
 * - Reading lists (curated collections)
 * - UI state for focused items
 *
 * This consolidated store provides a single source of truth for all content-related
 * state management, ensuring consistency and simplifying state synchronization.
 */

import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';

import type {
  ContentState,
  LibraryState,
  QueueState,
  ListState,
  LibraryStatus,
  LibraryItem
} from '../types';

import {
  createContentActions,
  createLibraryActions,
  createReadingStatusActions,
  createQueueActions,
  createListActions,
  createUIActions,
  type ContentActions,
  type LibraryActions,
  type ReadingStatusActions,
  type QueueActions,
  type ListActions,
  type UIActions,
  type ReadingStatusState
} from './actions';
import { createStoreSelectors } from './solidjs-zustand';

// Re-export types from actions for backward compatibility
export type { ReadingStatusItem, ReadingStatusState } from './actions';

// ============================================================================
// STORE INTERFACE DEFINITION
// ============================================================================

interface ContentStoreState {
  // ---- CONTENT STATE ----
  content: ContentState;

  // ---- LIBRARY STATE ----
  library: LibraryState;

  // ---- READING STATUS STATE ----
  readingStatus: ReadingStatusState;

  // ---- QUEUE STATE ----
  queues: QueueState;

  // ---- LISTS STATE ----
  lists: ListState;

  // ---- UI STATE ----
  focusedLibraryItemId: string | null;

  // ---- ACTIONS ----
  actions: ContentActions & LibraryActions & ReadingStatusActions & QueueActions & ListActions & UIActions;
}

// ============================================================================
// INITIAL STATE DEFINITIONS
// ============================================================================
const initialContentState: ContentState = {
  data: null,
  loading: 'idle',
  error: null,
  lastUpdated: null,
  filters: {},
  sort: { sortBy: 'createdAt', sortOrder: 'desc' },
  search: {
    query: '',
    isSearching: false,
    results: [],
    hasResults: false,
    recentSearches: [],
  },
};

const initialLibraryState: LibraryState = {
  data: null,
  loading: 'idle',
  error: null,
  lastUpdated: null,
  filters: {},
  sort: { sortBy: 'dateAdded', sortOrder: 'desc' },
  stats: {
    total: 0,
    reading: 0,
    completed: 0,
    toRead: 0,
  },
};

const initialReadingStatusState: ReadingStatusState = {
  data: null,
  loading: 'idle',
  error: null,
  lastUpdated: null,
};

const initialQueueState: QueueState = {
  queue: null,
  loading: 'idle',
  error: null,
  lastUpdated: null,
  items: {
    data: null,
    loading: 'idle',
    error: null,
    lastUpdated: null,
  },
  reorderMode: false,
};

const initialListState: ListState = {
  data: null,
  loading: 'idle',
  error: null,
  lastUpdated: null,
  activeList: null,
  items: {
    data: null,
    loading: 'idle',
    error: null,
    lastUpdated: null,
  },
  sharing: {
    isSharing: false,
  },
};

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================
const contentStore = createStore<ContentStoreState>()(
  devtools(
    immer((set, get) => ({
      // Initial state
      content: initialContentState,
      library: initialLibraryState,
      readingStatus: initialReadingStatusState,
      queues: initialQueueState,
      lists: initialListState,
      focusedLibraryItemId: null,

      // Combine all actions
      actions: {
        ...createContentActions(set),
        ...createLibraryActions(set, get),
        ...createReadingStatusActions(set),
        ...createQueueActions(set, get),
        ...createListActions(set, get),
        ...createUIActions(set),
      },
    })),
    {
      name: 'PorcupineContentStore',
    }
  )
);

// ============================================================================
// STORE EXPORTS & SELECTORS
// ============================================================================

export { contentStore };

// Create SolidJS-compatible hooks
const { useStore: useContentStore } = createStoreSelectors(contentStore);

// --- Direct State Access Functions ---
export const getContentState = () => contentStore.getState().content;
export const getLibraryState = () => contentStore.getState().library;
export const getQueuesState = () => contentStore.getState().queues;
export const getListsState = () => contentStore.getState().lists;
export const getContentActions = () => contentStore.getState().actions;

// --- Main State Selectors ---
export const useContent = () => useContentStore((state) => state.content);
export const useLibrary = () => useContentStore((state) => state.library);
export const useQueues = () => useContentStore((state) => state.queues);
export const useLists = () => useContentStore((state) => state.lists);

// --- Action Hooks ---
export const useContentActions = () => useContentStore((state) => state.actions);
export const useLibraryActions = () => useContentStore((state) => state.actions);
export const useQueueActions = () => useContentStore((state) => state.actions);
export const useListActions = () => useContentStore((state) => state.actions);

// --- Granular Content Selectors ---
export const useContentData = () => useContentStore((state) => state.content.data);
export const useContentLoading = () => useContentStore((state) => state.content.loading);
export const useContentError = () => useContentStore((state) => state.content.error);
export const useContentFilters = () => useContentStore((state) => state.content.filters);
export const useContentSort = () => useContentStore((state) => state.content.sort);
export const useContentSearch = () => useContentStore((state) => state.content.search);

export const useLibraryData = () => useContentStore((state) => state.library.data);
export const useLibraryLoading = () => useContentStore((state) => state.library.loading);
export const useLibraryStats = () => useContentStore((state) => state.library.stats);
export const useLibraryFilters = () => useContentStore((state) => state.library.filters);
export const useLibrarySort = () => useContentStore((state) => state.library.sort);

// --- Reading Status Selectors ---
export const useReadingStatusData = () => useContentStore((state) => state.readingStatus.data);
export const useReadingStatusLoading = () => useContentStore((state) => state.readingStatus.loading);
export const useReadingStatusError = () => useContentStore((state) => state.readingStatus.error);
export const useReadingStatusActions = () => useContentStore((state) => state.actions);

// --- Helper Functions for Library Filtering and Sorting ---

// Check if any filters are active
const hasActiveFilters = (filters: LibraryState['filters']): boolean => {
  if (filters.status) {
    return true;
  }
  if (filters.type) {
    return true;
  }
  if (filters.search) {
    return true;
  }
  return false;
};

// Check if custom sorting is needed
const needsCustomSorting = (sort: LibraryState['sort']): boolean => {
  return Boolean(sort.sortBy) && sort.sortBy !== 'dateAdded';
};

// Apply status filter
const matchesStatusFilter = (
  item: LibraryItem,
  status?: LibraryStatus | null
): boolean => {
  if (!status) {
    return true;
  }
  return item.libraryStatus === status;
};

// Apply type filter
const matchesTypeFilter = (
  item: LibraryItem,
  type?: string | null
): boolean => {
  if (!type) {
    return true;
  }
  return item.type === type;
};

// Apply search filter
const matchesSearchFilter = (item: LibraryItem, search?: string): boolean => {
  if (!search) {
    return true;
  }

  const searchLower = search.toLowerCase();
  const title = item.title.toLowerCase();
  const author = item.author?.name.toLowerCase() ?? '';
  const description = item.description?.toLowerCase() ?? '';

  const titleMatches = title.includes(searchLower);
  const authorMatches = author.includes(searchLower);
  const descriptionMatches = description.includes(searchLower);

  if (titleMatches) {
    return true;
  }
  if (authorMatches) {
    return true;
  }
  if (descriptionMatches) {
    return true;
  }
  return false;
};

// Apply all filters to an item
const matchesAllFilters = (
  item: LibraryItem,
  filters: LibraryState['filters']
): boolean => {
  const statusMatch = matchesStatusFilter(item, filters.status);
  const typeMatch = matchesTypeFilter(item, filters.type);
  const searchMatch = matchesSearchFilter(item, filters.search);

  return statusMatch && typeMatch && searchMatch;
};

// Get sort value for an item based on sort key
const getSortValue = (
  item: LibraryItem,
  sortBy?: string
): string | Date | LibraryStatus => {
  switch (sortBy) {
    case 'title':
      return item.title;
    case 'status':
      return item.libraryStatus ?? 'UNKNOWN';
    case 'dateAdded':
    default:
      return new Date(item.addedToLibraryAt ?? 0);
  }
};

// Compare two items for sorting
const compareItems = (
  a: LibraryItem,
  b: LibraryItem,
  sort: LibraryState['sort']
): number => {
  const compareA = getSortValue(a, sort.sortBy);
  const compareB = getSortValue(b, sort.sortBy);

  if (compareA < compareB) {
    return sort.sortOrder === 'asc' ? -1 : 1;
  }
  if (compareA > compareB) {
    return sort.sortOrder === 'asc' ? 1 : -1;
  }
  return 0;
};

// --- Granular Library Selectors ---
export const useFilteredLibraryData = () => useContentStore((state) => {
  const { data, filters, sort } = state.library;
  if (!data) {
    return [];
  }

  // Early return if no processing needed
  const shouldFilter = hasActiveFilters(filters);
  const shouldSort = needsCustomSorting(sort);

  if (!shouldFilter && !shouldSort) {
    return data;
  }

  // Apply filters if needed
  let result = shouldFilter ?
    data.filter(item => matchesAllFilters(item, filters)) :
    data;

  // Apply sorting if needed
  if (shouldSort) {
    result = [...result].sort((a, b) => compareItems(a, b, sort));
  }

  return result;
});

// --- Granular Queue Selectors ---
export const useQueue = () => useContentStore((state) => state.queues.queue);
export const useQueueItems = () => useContentStore((state) => state.queues.items.data);
export const useQueuesLoading = () => useContentStore((state) => state.queues.loading);
export const useQueuesError = () => useContentStore((state) => state.queues.error);

// --- Granular List Selectors ---
export const useActiveList = () => useContentStore((state) => state.lists.activeList);
export const useListItems = () => useContentStore((state) => state.lists.items.data);
export const useListsLoading = () => useContentStore((state) => state.lists.loading);

// --- Performance-Optimized Item Selectors ---
export const useLibraryItemById = (contentId: string) =>
  useContentStore((state) => state.library.data?.find(item => item.contentId === contentId));

export const useQueueItemById = (contentId: string) =>
  useContentStore((state) => state.queues.items.data?.find(item => item.contentId === contentId));

export const useListItemById = (contentId: string) =>
  useContentStore((state) => state.lists.items.data?.find(item => item.contentId === contentId));

// --- Utility Selectors ---
export const useIsAnyLoading = () => useContentStore((state) =>
  [state.content.loading, state.library.loading, state.queues.loading, state.lists.loading]
    .includes('loading')
);

// --- Stats Selectors ---
export const useLibraryCount = () => useContentStore((state) => state.library.stats.total);
export const useLibraryStatusCounts = () => useContentStore((state) => ({
  reading: state.library.stats.reading,
  completed: state.library.stats.completed,
  toRead: state.library.stats.toRead
}));

// --- Search Selectors ---
export const useContentSearchState = () => useContentStore((state) => ({
  query: state.content.search.query,
  isSearching: state.content.search.isSearching,
  hasResults: state.content.search.hasResults,
  results: state.content.search.results
}));

// --- Focused Item Selectors ---
export const useFocusedLibraryItemId = () => useContentStore((state) => state.focusedLibraryItemId);
export const useFocusedLibraryItem = () => useContentStore((state) => {
  const focusedId = state.focusedLibraryItemId;
  if (!focusedId || !state.library.data) {
    return null;
  }
  const foundItem = state.library.data.find(item => item.id.toString() === focusedId.toString());
  return foundItem ?? null;
});
export const useFocusedLibraryItemActions = () => useContentStore((state) => ({
  setFocusedLibraryItem: state.actions.setFocusedLibraryItem,
  clearFocusedLibraryItem: state.actions.clearFocusedLibraryItem,
}));