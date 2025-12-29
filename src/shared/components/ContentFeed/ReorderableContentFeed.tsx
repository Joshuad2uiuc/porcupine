/**
 * ReorderableContentFeed Component
 *
 * Extends ContentFeed with reordering capabilities.
 * Shows move up/down and remove buttons on hover for owner context.
 * Used for queue and list views where items can be reordered.
 */

import { Show, For } from 'solid-js';
import type { Component, JSX } from 'solid-js';

import { layouts, animations, utils, cards, typography } from '../../styles/tailwind-patterns';
import type { ContentData } from '../../types/content';
import CollectionItemActions from '../collections/CollectionItemActions';

import ContentFeedEmpty from './ContentFeedEmpty';
import ContentFeedError from './ContentFeedError';
import ContentFeedLoading from './ContentFeedLoading';
import type { ReorderableContentFeedProps, EmptyStateConfig, GapSize } from './types';

/**
 * Default empty state configuration for reorderable feeds
 */
const defaultEmptyState: EmptyStateConfig = {
  icon: 'inbox',
  title: 'No content found',
  description: 'There is no content to display.',
};

/**
 * Get the gap class for item spacing
 */
function getGapClass(gap: GapSize = 'md'): string {
  if (gap === 'sm') {
    return 'gap-4';
  }
  if (gap === 'lg') {
    return 'gap-8';
  }
  return 'gap-6';
}

/**
 * Default content item renderer for reorderable feeds
 */
function DefaultContentRenderer(props: {
  item: ContentData;
}): JSX.Element {
  return (
    <div class={`p-4 ${utils.surfaceBackground} rounded-lg ${cards.border} border`}>
      <div class={`font-medium ${utils.textPrimary}`}>{props.item.title}</div>
      <div class={`${typography.smallText} mt-1`}>
        {props.item.type} {props.item.author?.name ? `by ${props.item.author.name}` : ''}
      </div>
    </div>
  );
}

/**
 * ReorderableContentFeed - Content feed with reordering capabilities
 *
 * Extends the standard ContentFeed with:
 * - Move up/down buttons on hover
 * - Remove button on hover
 * - Only shows actions for owner context
 *
 * @example
 * ```tsx
 * <ReorderableContentFeed
 *   items={items()}
 *   loading={loading()}
 *   error={error()}
 *   viewContext="owner"
 *   onMoveItemUp={(id) => handleMoveUp(id)}
 *   onMoveItemDown={(id) => handleMoveDown(id)}
 *   onRemoveItem={(id) => handleRemove(id)}
 *   renderItem={(item) => <Content item={item} />}
 * />
 * ```
 */
const ReorderableContentFeed: Component<ReorderableContentFeedProps> = (props) => {
  // Determine if there's data to show
  const hasData = () => props.items.length > 0;

  // Check if we should show reorder actions (only for owners)
  const showActions = () => props.viewContext === 'owner';

  // Get the item renderer
  const renderItem = (item: ContentData): JSX.Element => {
    // Use custom renderer if provided
    if (props.renderItem) {
      // Note: We don't pass index here to avoid reactivity issues
      // The custom renderer can access it from the For each context if needed
      return props.renderItem(item, 0);
    }

    // Use built-in renderer
    return <DefaultContentRenderer item={item} />;
  };

  // Get empty state config, using default if not provided
  const getEmptyState = (): EmptyStateConfig => {
    return props.emptyState ?? defaultEmptyState;
  };

  // Get error message safely
  const getErrorMessage = (): string => {
    return props.error ?? 'An error occurred';
  };

  return (
    <div class={`${layouts.flexColumn} w-full ${animations.fadeIn} ${props.class ?? ''}`}>
      {/* Loading State */}
      <Show when={props.loading}>
        <ContentFeedLoading />
      </Show>

      {/* Error State */}
      <Show when={!props.loading && props.error}>
        <ContentFeedError
          message={getErrorMessage()}
          onRetry={props.onRetry}
        />
      </Show>

      {/* Empty State */}
      <Show when={!props.loading && !props.error && !hasData()}>
        <ContentFeedEmpty config={getEmptyState()} />
      </Show>

      {/* Content List with Reorder Actions */}
      <Show when={!props.loading && !props.error && hasData()}>
        <div class={`flex flex-col ${getGapClass(props.gap)}`}>
          <For each={props.items}>
            {(item, index) => (
              <div class="relative group">
                {/* Item Content */}
                {renderItem(item)}

                {/* Reorder/Remove Actions Overlay - Only for owners */}
                <Show when={showActions()}>
                  <CollectionItemActions
                    itemId={item.id}
                    itemIndex={index()}
                    totalItems={props.items.length}
                    onMoveItemUp={props.onMoveItemUp}
                    onMoveItemDown={props.onMoveItemDown}
                    onRemoveItem={props.onRemoveItem}
                  />
                </Show>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
};

export default ReorderableContentFeed;
