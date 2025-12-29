import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { utils, shadows } from '../../styles/tailwind-patterns';
import Button from '../Button';
import Icon from '../Icon';

interface CollectionItemActionsProps {
  itemId: string;
  itemIndex: number;
  totalItems: number;
  onRemoveItem?: (itemId: string) => void;
  onMoveItemUp?: (itemId: string) => void;
  onMoveItemDown?: (itemId: string) => void;
}

const CollectionItemActions: Component<CollectionItemActionsProps> = (props) => {
  return (
    <div class="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
      {/* Reorder buttons - only show if move functions are available */}
      <Show when={props.onMoveItemUp ?? props.onMoveItemDown}>
        <div class="flex flex-col gap-1 mr-2">
          <Show when={props.onMoveItemUp && props.itemIndex > 0}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => props.onMoveItemUp?.(props.itemId)}
              class={`${utils.surfaceBackground} ${shadows.sm} p-2 h-10 w-10 flex items-center justify-center`}
              title="Move up"
            >
              <Icon name="chevron-up" size={18} />
            </Button>
          </Show>
          <Show when={props.onMoveItemDown && props.itemIndex < props.totalItems - 1}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => props.onMoveItemDown?.(props.itemId)}
              class={`${utils.surfaceBackground} ${shadows.sm} p-2 h-10 w-10 flex items-center justify-center`}
              title="Move down"
            >
              <Icon name="chevron-down" size={18} />
            </Button>
          </Show>
        </div>
      </Show>

      {/* Remove button */}
      <Show when={props.onRemoveItem}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => props.onRemoveItem?.(props.itemId)}
          class={`${utils.surfaceBackground} ${shadows.sm} p-2 h-10 w-10 flex items-center justify-center`}
          title="Remove from collection"
        >
          <Icon name="x" size={18} />
        </Button>
      </Show>
    </div>
  );
};

export default CollectionItemActions;
