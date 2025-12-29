import { createSignal, createEffect, createMemo } from 'solid-js';

import {
  LibraryLoadingStates,
  useLibraryFilters,
  useLibraryFocus,
  useLibraryMount
} from '../../features/library';
import type { TransformedLibraryItem } from '../../features/library/components';
import {
  useLibraryActions,
  useLibraryData,
  useLibraryLoading,
  useLibraryStats
} from '../../shared/stores/contentStore';

import { LibraryContentDisplay } from './components/LibraryContentDisplay';

// Helper function to get library items based on filter state
function getDisplayLibraryItems(
  hasLoadedFiltered: boolean,
  filteredItems: TransformedLibraryItem[],
  storeData: TransformedLibraryItem[]
): TransformedLibraryItem[] {
  // Always use filtered items if they've been loaded, since we fetch them on mount
  return hasLoadedFiltered ? filteredItems : storeData;
}

// Helper function to get total item count
function getTotalItemCount(totalCount: number, statsTotal: number): number {
  return totalCount > 0 ? totalCount : statsTotal;
}

// Library page component that requires authentication
function LibraryContent() {
  const libraryActions = useLibraryActions();
  const libraryData = useLibraryData();
  const libraryLoading = useLibraryLoading();
  const libraryStats = useLibraryStats();

  const filters = useLibraryFilters();
  const [showFilters, setShowFilters] = createSignal(false);
  let shelvesRef: HTMLDivElement | null = null;

  // Automatically show filters when filters become active
  createEffect(() => {
    if (filters.hasActiveFilters() && !showFilters()) {
      setShowFilters(true);
    }
  });

  // Memoized computed values
  const libraryItems = createMemo((): TransformedLibraryItem[] => {
    const filtered = filters.filteredLibraryItems();
    const storeData = libraryData() ?? [];
    return getDisplayLibraryItems(
      filters.hasLoadedFiltered(),
      filtered,
      storeData as unknown as TransformedLibraryItem[]
    );
  });

  const isLoading = createMemo(() => libraryLoading() === 'loading' || filters.isLoadingFiltered());
  const isError = createMemo(() => libraryLoading() === 'error');
  const getTotalItems = createMemo(() => getTotalItemCount(filters.totalCount(), libraryStats().total));

  const focus = useLibraryFocus(() => libraryItems());

  // Event handlers
  const handleClickOutside = (e: MouseEvent) => {
    if (shelvesRef && !shelvesRef.contains(e.target as Node)) {
      focus.clearFocus();
    }
  };

  const handleLibraryRefresh = () => {
    libraryActions().refreshLibrary(null).catch(() => {});
    filters.loadFilteredLibrary().catch(() => {});
  };

  // Mount lifecycle
  useLibraryMount(
    filters.setTotalCount,
    filters.loadFilteredLibrary,
    handleClickOutside,
    handleLibraryRefresh,
    libraryStats().total
  );

  return (
    <div class="space-y-6">
      <LibraryLoadingStates
        isLoading={isLoading()}
        isError={isError()}
        onRetry={handleLibraryRefresh}
      />

      {!isLoading() && !isError() && (
        <LibraryContentDisplay
          showFilters={showFilters()}
          hasActiveFilters={filters.hasActiveFilters()}
          activeFilterCount={filters.getActiveFilterCount()}
          totalCount={filters.totalCount()}
          onToggleFilters={() => setShowFilters(!showFilters())}
          localFilters={filters.localFilters()}
          onFiltersChange={filters.handleFiltersChange}
          getTotalItems={getTotalItems()}
          libraryItems={libraryItems()}
          hoveredItem={focus.hoveredItem}
          focusedItemId={focus.focusedItemId}
          focusedItem={focus.focusedItem}
          onSetHovered={(idx) => focus.handleHoverItem(idx)}
          onSetFocused={(itemId) => focus.handleClickItem(itemId)}
          onLibraryRefresh={() => handleLibraryRefresh()}
          shelvesRef={(el) => (shelvesRef = el)}
          checkFiltersActive={filters.checkFiltersActive}
          appliedFilters={filters.appliedFilters()}
        />
      )}
    </div>
  );
}

// Export the library page - auth protection handled at root level
export default function Library() {
  return <LibraryContent />;
}
