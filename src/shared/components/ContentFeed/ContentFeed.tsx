/**
 * ContentFeed Component
 *
 * A unified component for rendering content lists with consistent
 * loading, error, and empty states. Supports custom item renderers
 * or built-in variants for different content display modes.
 */

import { Show, For } from 'solid-js';
import type { Component, JSX } from 'solid-js';

import { layouts, animations, utils, cards, typography } from '../../styles/tailwind-patterns';
import type { ContentData } from '../../types/content';

import ContentFeedEmpty from './ContentFeedEmpty';
import ContentFeedError from './ContentFeedError';
import ContentFeedLoading from './ContentFeedLoading';
import type { ContentFeedProps, EmptyStateConfig, GapSize } from './types';

/**
 * Default empty state configuration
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
 * Default content item renderer
 * This renders a basic card for each item.
 * In practice, the parent component should pass a renderItem for custom rendering.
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
 * ContentFeed - Main component for rendering content lists
 *
 * Provides a unified interface for displaying lists of content with:
 * - Loading state with spinner
 * - Error state with retry button
 * - Empty state with configurable message
 * - Custom or built-in item rendering
 *
 * @example
 * ```tsx
 * // With custom renderer
 * <ContentFeed
 *   items={items()}
 *   loading={loading()}
 *   error={error()}
 *   onRetry={refetch}
 *   renderItem={(item) => <Content item={item} />}
 *   emptyState={{
 *     icon: 'bookmark',
 *     title: 'No items in queue',
 *     description: 'Add content to your reading queue',
 *   }}
 * />
 *
 * // With built-in variant
 * <ContentFeed
 *   items={items()}
 *   loading={loading()}
 *   itemVariant="content"
 * />
 * ```
 */
const ContentFeed: Component<ContentFeedProps> = (props) => {
  // Determine if there's data to show
  const hasData = () => props.items.length > 0;

  // Get the item renderer
  const renderItem = (item: ContentData, index: number): JSX.Element => {
    // Use custom renderer if provided
    if (props.renderItem) {
      return props.renderItem(item, index);
    }

    // Use built-in renderer based on variant
    // For now, we use a simple default renderer
    // In Phase 4, we'll wire up the actual Content, ContentPost, etc.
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

      {/* Content List */}
      <Show when={!props.loading && !props.error && hasData()}>
        <div class={`flex flex-col ${getGapClass(props.gap)}`} data-testid="content-feed-list">
          <For each={props.items}>
            {/* eslint-disable-next-line solid/reactivity */}
            {(item, index) => renderItem(item, index())}
          </For>
        </div>
      </Show>
    </div>
  );
};

export default ContentFeed;
