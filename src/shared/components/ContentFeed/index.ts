/**
 * ContentFeed Module
 *
 * Unified components for rendering content lists with consistent
 * loading, error, and empty states.
 */

// Main components
export { default as ContentFeed } from './ContentFeed';
export { default as ReorderableContentFeed } from './ReorderableContentFeed';

// Sub-components
export { default as ContentFeedLoading } from './ContentFeedLoading';
export { default as ContentFeedError } from './ContentFeedError';
export { default as ContentFeedEmpty } from './ContentFeedEmpty';

// Types
export type {
  ContentFeedProps,
  ReorderableContentFeedProps,
  ContentFeedLoadingProps,
  ContentFeedErrorProps,
  ContentFeedEmptyProps,
  EmptyStateConfig,
  ItemVariant,
  GapSize,
  ViewContext,
} from './types';

// Utilities
export { gapSizeMap } from './types';
