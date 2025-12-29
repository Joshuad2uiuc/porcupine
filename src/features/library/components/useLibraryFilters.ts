import { createSignal, createEffect, onCleanup } from 'solid-js';

import { DEBOUNCE_DELAY_LIBRARY_SEARCH } from '../../../shared/constants/ui';

import { fetchLibraryItems, type TransformedLibraryItem } from './libraryApiHelpers';

export interface FilterOptions {
  status?: string;
  type?: string;
  author?: string;
  search?: string;
  publishedYear?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Helper function to check if any filter value is set
 */
function hasFilterValue(value: string | null | undefined): boolean {
  return Boolean(value && value.trim() !== '');
}

/**
 * Helper function to check if sort settings are non-default
 */
function hasNonDefaultSort(sortBy: string | null | undefined, sortOrder: string | null | undefined): boolean {
  return Boolean(
    (sortBy ?? null) !== 'addedAt' ||
    (sortOrder ?? null) !== 'desc'
  );
}

/**
 * Helper function to check if filters are active for any filter object
 */
function checkFiltersActiveInternal(filters: FilterOptions): boolean {
  if (hasFilterValue(filters.status)) {
    return true;
  }
  if (hasFilterValue(filters.type)) {
    return true;
  }
  if (hasFilterValue(filters.author)) {
    return true;
  }
  if (hasFilterValue(filters.search)) {
    return true;
  }
  if (hasFilterValue(filters.publishedYear)) {
    return true;
  }
  if (hasNonDefaultSort(filters.sortBy, filters.sortOrder)) {
    return true;
  }
  return false;
}

/**
 * Calculate active filter count for badge
 */
function calculateActiveFilterCount(filters: FilterOptions): number {
  let count = 0;
  if (filters.status) {
    count += 1;
  }
  if (filters.type) {
    count += 1;
  }
  if (filters.author) {
    count += 1;
  }
  if (filters.search) {
    count += 1;
  }
  if (filters.publishedYear) {
    count += 1;
  }
  if (filters.sortBy && filters.sortBy !== 'addedAt') {
    count += 1;
  }
  if (filters.sortOrder && filters.sortOrder !== 'desc') {
    count += 1;
  }
  return count;
}

/**
 * Custom hook for managing library filter state and API calls
 */
export function useLibraryFilters() {
  // Separate local filter state (for UI) from applied filters (for API)
  const [localFilters, setLocalFilters] = createSignal<FilterOptions>({
    sortBy: 'addedAt',
    sortOrder: 'desc'
  });
  const [appliedFilters, setAppliedFilters] = createSignal<FilterOptions>({
    sortBy: 'addedAt',
    sortOrder: 'desc'
  });
  const [totalCount, setTotalCount] = createSignal(0);
  const [currentPage, setCurrentPage] = createSignal(1);
  const [isLoadingFiltered, setIsLoadingFiltered] = createSignal(false);
  const [filteredLibraryItems, setFilteredLibraryItems] = createSignal<TransformedLibraryItem[]>([]);
  const [hasLoadedFiltered, setHasLoadedFiltered] = createSignal(false);

  // Debounce timeout ref
  let debounceTimeoutId: ReturnType<typeof setTimeout> | null = null;

  // Helper function to check if filters are active (uses local filters)
  const hasActiveFilters = () => {
    return checkFiltersActiveInternal(localFilters());
  };

  // Get active filter count for badge
  const getActiveFilterCount = () => {
    return calculateActiveFilterCount(localFilters());
  };

  // Check if specific filters are active
  const checkFiltersActive = (filters: FilterOptions): boolean => {
    return checkFiltersActiveInternal(filters);
  };

  // Load filtered library data
  const loadFilteredLibrary = async() => {
    setIsLoadingFiltered(true);
    const currentFilters = appliedFilters();
    const page = currentPage();

    const result = await fetchLibraryItems(currentFilters, page).catch(() => ({
      items: [],
      total: 0
    }));

    setFilteredLibraryItems(result.items);
    setTotalCount(result.total);
    setHasLoadedFiltered(true);
    setIsLoadingFiltered(false);
  };

  // Handle filter changes with proper debouncing
  const handleFiltersChange = (newFilters: FilterOptions) => {
    setLocalFilters(newFilters);
    setCurrentPage(1);

    if (debounceTimeoutId) {
      clearTimeout(debounceTimeoutId);
    }

    debounceTimeoutId = setTimeout(() => {
      setAppliedFilters(newFilters);
    }, DEBOUNCE_DELAY_LIBRARY_SEARCH);
  };

  // Watch for applied filter changes and reload data
  createEffect(() => {
    appliedFilters();
    loadFilteredLibrary().catch(() => {
      // Error handled by component state
    });
  });

  // Cleanup on unmount
  onCleanup(() => {
    if (debounceTimeoutId) {
      clearTimeout(debounceTimeoutId);
    }
  });

  return {
    localFilters,
    appliedFilters,
    totalCount,
    currentPage,
    isLoadingFiltered,
    filteredLibraryItems,
    hasLoadedFiltered,
    hasActiveFilters,
    getActiveFilterCount,
    checkFiltersActive,
    loadFilteredLibrary,
    handleFiltersChange,
    setTotalCount
  };
}
