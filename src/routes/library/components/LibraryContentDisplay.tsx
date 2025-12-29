import type { Component, Accessor } from 'solid-js';
import { Show } from 'solid-js';

import {
  LibraryDisplay,
  LibraryEmptyState,
  LibraryFilters,
  LibraryToolbar
} from '../../../features/library';
import type { TransformedLibraryItem, FilterOptions } from '../../../features/library/components';

interface LibraryContentDisplayProps {
  showFilters: boolean;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  totalCount: number;
  onToggleFilters: () => void;
  localFilters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  getTotalItems: number;
  libraryItems: TransformedLibraryItem[];
  hoveredItem: Accessor<number | null>;
  focusedItemId: Accessor<string | null>;
  focusedItem: Accessor<TransformedLibraryItem | null>;
  onSetHovered: (idx: number | null) => void;
  onSetFocused: (itemId: string | null) => void;
  onLibraryRefresh: () => void;
  shelvesRef: (el: HTMLDivElement) => void;
  checkFiltersActive: (filters: FilterOptions) => boolean;
  appliedFilters: FilterOptions;
}

export const LibraryContentDisplay: Component<LibraryContentDisplayProps> = (props) => (
  <>
    <LibraryToolbar
      showFilters={props.showFilters}
      hasActiveFilters={props.hasActiveFilters}
      activeFilterCount={props.activeFilterCount}
      totalCount={props.totalCount}
      onToggleFilters={props.onToggleFilters}
    />

    <Show when={props.showFilters}>
      <div class="mb-6">
        <LibraryFilters
          filters={props.localFilters}
          onFiltersChange={props.onFiltersChange}
          totalItems={props.getTotalItems}
        />
      </div>
    </Show>

    <Show when={props.libraryItems.length > 0}>
      <LibraryDisplay
        items={props.libraryItems}
        hoveredItem={props.hoveredItem}
        focusedItemId={props.focusedItemId}
        focusedItem={props.focusedItem}
        onSetHovered={props.onSetHovered}
        onSetFocused={props.onSetFocused}
        onLibraryRefresh={props.onLibraryRefresh}
        shelvesRef={props.shelvesRef}
      />
    </Show>

    <Show when={props.libraryItems.length === 0}>
      <LibraryEmptyState
        hasActiveFilters={props.checkFiltersActive(props.appliedFilters)}
      />
    </Show>
  </>
);
