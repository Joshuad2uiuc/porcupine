/**
 * Empty State Configurations
 *
 * Centralized empty state configurations for ContentFeed and similar components.
 * These provide consistent messaging across the application.
 */

import type { EmptyStateConfig } from '../components/ContentFeed/types';

// ============================================================================
// HOME / FEED
// ============================================================================

export const EMPTY_STATE_HOME_FEED: EmptyStateConfig = {
  icon: 'note',
  title: 'Welcome to Porcupine',
  description: 'Use the quick create box above to add your first item, or follow some users to see their content'
};

// ============================================================================
// CURRENTLY READING
// ============================================================================

export const EMPTY_STATE_CURRENTLY_READING_OWNER: EmptyStateConfig = {
  icon: 'book-open',
  title: 'Nothing currently reading',
  description: 'Start reading something from your queue or library'
};

export const EMPTY_STATE_CURRENTLY_READING_VIEWER: EmptyStateConfig = {
  icon: 'book-open',
  title: 'No content currently reading',
  description: 'This user is not currently reading any content'
};

// ============================================================================
// POSTS
// ============================================================================

export const EMPTY_STATE_POSTS_OWNER: EmptyStateConfig = {
  icon: 'pencil',
  title: 'No posts yet',
  description: 'Create some content to see your activity here'
};

export const EMPTY_STATE_POSTS_VIEWER: EmptyStateConfig = {
  icon: 'pencil',
  title: 'No posts yet',
  description: "This user hasn't shared any posts"
};

// ============================================================================
// READING HISTORY
// ============================================================================

export const EMPTY_STATE_READING_HISTORY_OWNER: EmptyStateConfig = {
  icon: 'clock',
  title: 'No reading history yet',
  description: "You haven't started tracking your reading progress"
};

export const EMPTY_STATE_READING_HISTORY_VIEWER: EmptyStateConfig = {
  icon: 'clock',
  title: 'No reading history yet',
  description: "This user hasn't started tracking their reading progress"
};

// ============================================================================
// QUEUE
// ============================================================================

export const EMPTY_STATE_QUEUE_OWNER: EmptyStateConfig = {
  icon: 'queue',
  title: 'Reading queue is empty',
  description: "You haven't added anything to your reading queue yet"
};

export const EMPTY_STATE_QUEUE_VIEWER: EmptyStateConfig = {
  icon: 'queue',
  title: 'Reading queue is empty',
  description: "This user hasn't added anything to their reading queue yet"
};

// ============================================================================
// LISTS
// ============================================================================

export const EMPTY_STATE_LIST_ITEMS: EmptyStateConfig = {
  icon: 'list',
  title: 'This list is empty',
  description: 'No items have been added to this list yet'
};

// ============================================================================
// SEARCH
// ============================================================================

export const EMPTY_STATE_SEARCH_RESULTS: EmptyStateConfig = {
  icon: 'search',
  title: 'No results found',
  description: 'Try adjusting your search query'
};

// ============================================================================
// LIBRARY
// ============================================================================

export const EMPTY_STATE_LIBRARY: EmptyStateConfig = {
  icon: 'book',
  title: 'Your library is empty',
  description: 'Add content to your library to start tracking your reading'
};

// ============================================================================
// CONTENT FEED DEFAULTS
// ============================================================================

export const EMPTY_STATE_DEFAULT: EmptyStateConfig = {
  icon: 'inbox',
  title: 'No content found',
  description: 'There is no content to display.'
};
