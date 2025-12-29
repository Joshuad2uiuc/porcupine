/**
 * ContentFeed Types
 *
 * Type definitions for the unified ContentFeed component system.
 * These types provide configuration options for rendering content lists
 * with consistent loading, error, and empty states.
 */

import type { JSX } from 'solid-js';

import type { ContentData } from '../../types/content';

/**
 * Configuration for the empty state display
 */
export interface EmptyStateConfig {
  /** Icon name to display (from Icon component) */
  icon?: string;

  /** Title text for the empty state */
  title: string;

  /** Optional description text */
  description?: string;

  /** Optional action button configuration */
  action?: {
    /** Button label text */
    label: string;
    /** Click handler */
    onClick: () => void;
  };
}

/**
 * Built-in item rendering variants
 */
export type ItemVariant = 'content' | 'contentPost' | 'readingHistory';

/**
 * Gap size options for spacing between items
 */
export type GapSize = 'sm' | 'md' | 'lg';

/**
 * View context for determining what actions/UI to show
 */
export type ViewContext = 'owner' | 'viewer';

/**
 * Props for the main ContentFeed component
 */
export interface ContentFeedProps<T = ContentData> {
  /** Data items to render */
  items: T[];

  /** Loading state - shows loading spinner when true */
  loading?: boolean;

  /** Error message - shows error state when set */
  error?: string | null;

  /** Custom item renderer function */
  renderItem?: (item: T, index: number) => JSX.Element;

  /** Built-in item variant (used when renderItem is not provided) */
  itemVariant?: ItemVariant;

  /** Empty state configuration */
  emptyState?: EmptyStateConfig;

  /** Retry callback for error state */
  onRetry?: () => void;

  /** Refresh callback passed to Content items */
  onRefresh?: () => void;

  /** View context for determining owner/viewer UI */
  viewContext?: ViewContext;

  /** Gap between items: 'sm' = gap-4, 'md' = gap-6, 'lg' = gap-8 */
  gap?: GapSize;

  /** Additional CSS classes */
  class?: string;
}

/**
 * Props for the reorderable content feed variant
 */
export interface ReorderableContentFeedProps<T = ContentData> extends ContentFeedProps<T> {
  /** Handler for moving an item up in the list */
  onMoveItemUp?: (itemId: string) => void;

  /** Handler for moving an item down in the list */
  onMoveItemDown?: (itemId: string) => void;

  /** Handler for removing an item from the list */
  onRemoveItem?: (itemId: string) => void;
}

/**
 * Props for the ContentFeedLoading component
 */
export interface ContentFeedLoadingProps {
  /** Additional CSS classes */
  class?: string;
}

/**
 * Props for the ContentFeedError component
 */
export interface ContentFeedErrorProps {
  /** Error message to display */
  message: string;

  /** Retry callback */
  onRetry?: () => void;

  /** Additional CSS classes */
  class?: string;
}

/**
 * Props for the ContentFeedEmpty component
 */
export interface ContentFeedEmptyProps {
  /** Empty state configuration */
  config: EmptyStateConfig;

  /** Additional CSS classes */
  class?: string;
}

/**
 * Map gap size to Tailwind class
 */
export const gapSizeMap: Record<GapSize, string> = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
};
