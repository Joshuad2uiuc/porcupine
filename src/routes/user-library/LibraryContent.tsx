import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { Content } from '../../features/content';
import { LibraryShelves } from '../../features/library';
import { utils, typography } from '../../shared/styles/tailwind-patterns';
import type { ContentType, LibraryItem } from '../../shared/types';

interface LibraryContentProps {
  libraryData: LibraryItem[];
  hoveredItem: () => number | null;
  selectedItem: () => number | null;
  setHoveredItem: (index: number | null) => void;
  setSelectedItem: (index: number | null) => void;
  onLibraryRefresh: () => void;
  shelvesRef?: (el: HTMLDivElement) => void;
}

const LibraryContent: Component<LibraryContentProps> = (props) => {
  const libraryLength = () => props.libraryData.length;

  // Helper function to safely get library item by index
  const getLibraryItemByIndex = (index: number) => {
    const items = props.libraryData;
    const hasValidIndex = index >= 0 && index < items.length;

    if (!hasValidIndex) {
      return null;
    }
    return items.at(index) ?? null;
  };

  return (
    <div class="mb-4">
      <div class="flex justify-between items-center mb-6">
        <span class={`${typography.smallText} ${utils.textSecondary}`}>
          {libraryLength()} {libraryLength() === 1 ? 'book' : 'books'}
        </span>
      </div>

      <div ref={props.shelvesRef}>
        {/* Library Shelves */}
        <LibraryShelves
          items={props.libraryData.map(item => ({
            id: item.id,
            title: item.title,
            author: typeof item.author === 'string' ?
              { name: item.author } :
              item.author,
            type: item.type as ContentType,
            inLibrary: true,
            libraryStatus: item.libraryStatus
          }))}
          hoveredItem={props.hoveredItem}
          focusedItemId={() => {
            const idx = props.selectedItem();
            if (idx === null) {return null;}
            const item = getLibraryItemByIndex(idx);
            return item?.id ?? null;
          }}
          setHoveredItem={props.setHoveredItem}
          setFocusedItem={(itemId) => {
            if (itemId === null) {
              props.setSelectedItem(null);
              return;
            }
            const idx = props.libraryData.findIndex((item) => item.id === itemId);
            props.setSelectedItem(idx >= 0 ? idx : null);
          }}
        />

        {/* Content Detail Card */}
        <div class="mt-6">
          <Show when={libraryLength() > 0 && props.selectedItem() !== null}>
            <div>
              {(() => {
                const selectedIndex = props.selectedItem() ?? -1;
                const selectedLibraryItem = getLibraryItemByIndex(selectedIndex);

                return (
                  <Show
                    when={props.selectedItem() !== null && selectedLibraryItem !== null}
                    fallback={null}
                  >
                    <Content
                      item={{
                        id: selectedLibraryItem?.id ?? '',
                        title: selectedLibraryItem?.title ?? '',
                        author: typeof selectedLibraryItem?.author === 'string' ?
                          { name: selectedLibraryItem.author } :
                          selectedLibraryItem?.author,
                        type: selectedLibraryItem?.type as ContentType,
                        inLibrary: true,
                        hasRead: false,
                        wantToRead: false
                      }}
                      onLibraryRefresh={props.onLibraryRefresh}
                    />
                  </Show>
                );
              })()}
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
};

export default LibraryContent;
