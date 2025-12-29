import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { LibraryShelves } from '../';
import type { ContentData } from '../../../shared/types/content';
import { ErrorLogger } from '../../../shared/utils/errorHandling';
import { Content } from '../../content';

import type { TransformedLibraryItem } from './libraryApiHelpers';

interface LibraryDisplayProps {
  items: TransformedLibraryItem[];
  hoveredItem: () => number | null;
  focusedItemId: () => string | null;
  focusedItem: () => TransformedLibraryItem | null;
  onSetHovered: (idx: number | null) => void;
  onSetFocused: (itemId: string | null) => void;
  onLibraryRefresh: () => void;
  shelvesRef: (el: HTMLDivElement) => void;
}

const LibraryDisplay: Component<LibraryDisplayProps> = (props) => {
  return (
    <div ref={props.shelvesRef}>
      {/* Top 3 rows: horizontally scrollable compact book shelves */}
      <LibraryShelves
        items={
          props.items as unknown as Array<{
            id: string;
            title: string;
            author?: { name: string };
            type: string;
            inLibrary?: boolean;
            libraryStatus?: string;
          }>
        }
        hoveredItem={props.hoveredItem}
        focusedItemId={props.focusedItemId}
        setHoveredItem={(idx) => {
          ErrorLogger.info(`Setting hovered item: ${idx}`, 'LIBRARY_HOVER');
          props.onSetHovered(idx);
        }}
        setFocusedItem={(itemId) => {
          ErrorLogger.info(`Setting focused item: ${itemId}`, 'LIBRARY_FOCUS');
          props.onSetFocused(itemId ?? '');
        }}
      />
      {/* Fourth row: detailed card */}
      <div class="mt-6">
        <Show when={props.items.length > 0 && props.focusedItemId() !== null && props.focusedItem() !== null}>
          <div>
            <Content
              item={props.focusedItem() as unknown as ContentData}
              onLibraryRefresh={() => props.onLibraryRefresh()}
            />
          </div>
        </Show>
      </div>
    </div>
  );
};

export default LibraryDisplay;
