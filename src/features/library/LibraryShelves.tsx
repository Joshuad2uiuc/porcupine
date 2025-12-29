import { For, Show, createMemo } from 'solid-js';

import { utils } from '../../shared/styles/tailwind-patterns';

import LibraryShelfItem from './LibraryShelfItem';

interface LibraryItem {
  id: string;
  title: string;
  author?: { name: string };
  type: string;
  inLibrary?: boolean;
  libraryStatus?: string;
}

export function LibraryShelves(props: {
  items: LibraryItem[],
  hoveredItem: () => number | null,
  focusedItemId: () => string | null,
  setHoveredItem: (idx: number | null) => void,
  setFocusedItem: (itemId: string | null) => void,
}) {
  // Calculate shelf configuration once and derive both shelves and shelf size
  const shelfConfig = createMemo(() => {
    const allItems = props.items;
    const itemCount = allItems.length;

    // Early return for empty state
    if (itemCount === 0) {
      return { shelves: [], shelfSize: 0 };
    }

    // Determine number of rows based on item count (optimized thresholds)
    const SMALL_SHELF_THRESHOLD = 30;
    const MEDIUM_SHELF_THRESHOLD = 60;
    const MIN_ROWS = 1;
    const MED_ROWS = 2;
    const MAX_ROWS = 3;

    let numRows = MAX_ROWS;
    if (itemCount <= SMALL_SHELF_THRESHOLD) {
      numRows = MIN_ROWS;
    } else if (itemCount <= MEDIUM_SHELF_THRESHOLD) {
      numRows = MED_ROWS;
    }

    // Calculate items per shelf
    const itemsPerShelf = Math.ceil(itemCount / numRows);

    // Create shelves array using more efficient approach
    const shelves = Array.from({ length: numRows }, (_, i) => {
      const start = i * itemsPerShelf;
      const end = Math.min(start + itemsPerShelf, itemCount);
      return allItems.slice(start, end);
    });

    return { shelves, shelfSize: itemsPerShelf };
  });

  // Derived accessors (no additional computation)
  const shelves = () => shelfConfig().shelves;
  const shelfSize = () => shelfConfig().shelfSize;

  return (
    <div class="flex flex-col gap-4 w-full max-w-full overflow-hidden" data-component="library-shelves">
      <For each={shelves()}>
        {(shelf, shelfIdx) => (
          <div class="relative w-full max-w-full" data-shelf-idx={shelfIdx()}>
            <div class="flex overflow-x-auto gap-2 py-2 pb-3 hide-scrollbar snap-x"
                 style={{
                   'scrollbar-width': 'none',
                   '-webkit-overflow-scrolling': 'touch',
                   'overflow-x': 'auto',
                   width: '100%',
                   'max-width': '100%'
                 }}>
              <Show when={shelf.length > 0} fallback={
                <div class={`w-full py-4 text-center ${utils.textTertiary}`}>
                  No items on this shelf
                </div>
              }>
                <For each={shelf}>
                  {(item, i) => {
                    // Memoize global index calculation to avoid recomputation
                    const globalIndex = createMemo(() => shelfIdx() * shelfSize() + i());
                    return (
                      <div class="snap-start" data-item-idx={i()}>
                        <LibraryShelfItem
                          item={item}
                          globalIndex={globalIndex()}
                          hoveredItem={props.hoveredItem}
                          focusedItemId={props.focusedItemId}
                          setHoveredItem={props.setHoveredItem}
                          setFocusedItem={props.setFocusedItem}
                        />
                      </div>
                    );
                  }}
                </For>
              </Show>
            </div>

            {/* Visual indicator for horizontal scrolling on mobile */}
            <div class="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 bg-gradient-to-l from-gray-50 dark:from-gray-900 to-transparent w-8 h-12 pointer-events-none opacity-75" />
          </div>
        )}
      </For>
    </div>
  );
}

