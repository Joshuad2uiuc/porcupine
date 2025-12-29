/**
 * Canonical API Response Schemas
 *
 * This file defines the SINGLE SOURCE OF TRUTH for all API response shapes.
 * All API routes should use these schemas to ensure consistent responses.
 *
 * ARCHITECTURE:
 * - Base schemas: Reusable building blocks (author, domain, content)
 * - Item schemas: Collection items (queue item, list item, library item)
 * - Response schemas: Full API responses with pagination/metadata
 *
 * CONVENTIONS:
 * - All IDs are strings (CUID format)
 * - All dates are ISO 8601 strings (not Date objects)
 * - Content type is UPPERCASE (matches Prisma enum: ARTICLE, BOOK, etc.)
 * - Author/Domain are always objects with { id, name }, not plain strings
 * - Nullable fields use .nullable(), not .optional()
 *
 * USAGE:
 * ```typescript
 * // In API routes - validate responses
 * import { queueWithItemsResponseSchema, type QueueWithItemsResponse } from '~/shared/validation/schemas';
 *
 * // In hooks - use inferred types
 * import type { QueueWithItemsResponse, QueueItemWithContent } from '~/shared/validation/schemas';
 * ```
 */

import { z } from 'zod';

// Define enum schemas locally to avoid importing from generated folder
// (generated folder is excluded from tsconfig.json)
// Keep in sync with Prisma schema
const ContentTypeSchema = z.enum([
  'ARTICLE',
  'BOOK',
  'PAPER',
  'ESSAY',
  'BLOG',
  'MAGAZINE',
  'NEWSPAPER',
  'OTHER',
]);

const ReadingStatusSchema = z.enum([
  'NONE',
  'READING',
  'PAUSED',
  'PARTIALLY_READ',
  'COMPLETED',
]);

const ActionTypeSchema = z.enum([
  'READ',
  'READING',
  'QUEUED',
  'WROTE',
  'PUBLISHED',
  'BOUGHT',
]);

// ============================================================================
// BASE ENTITY SCHEMAS
// These are the building blocks for all API responses
// ============================================================================

/**
 * Author object in API responses.
 * Always an object with id and name, never a plain string.
 */
export const apiAuthorSchema = z.object({
  id: z.string(),
  name: z.string(),
});

/**
 * Domain object in API responses.
 * Always an object with id and name, never a plain string.
 */
export const apiDomainSchema = z.object({
  id: z.string(),
  name: z.string(),
});

/**
 * Brief user info for attribution (e.g., "first cataloged by").
 */
export const apiUserBriefSchema = z.object({
  id: z.string(),
  name: z.string(),
  handle: z.string(),
});

/**
 * Full user info for posts/feed items.
 */
export const apiUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  handle: z.string(),
  avatarUrl: z.string().nullable(),
  bio: z.string().nullable(),
});

// ============================================================================
// CONTENT SCHEMAS
// The core content entity with different levels of detail
// ============================================================================

/**
 * Minimal content fields - for list views, summaries.
 * Use when you only need basic identification.
 */
export const contentMinimalSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: ContentTypeSchema,
});

/**
 * Standard content fields - for most UI displays.
 * Includes author, domain, and common metadata.
 */
export const contentStandardSchema = contentMinimalSchema.extend({
  description: z.string().nullable(),
  url: z.string().nullable(),
  coverImage: z.string().nullable(),
  author: apiAuthorSchema.nullable(),
  domain: apiDomainSchema.nullable(),
  readingTime: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/**
 * Full content fields - includes all metadata.
 * Use for detail views, editing, or when all data is needed.
 */
export const contentFullSchema = contentStandardSchema.extend({
  pages: z.number().nullable(),
  readingTime: z.number().nullable(),
  publishedDate: z.string().nullable(),
  isbn: z.string().nullable(),
  firstCatalogUser: apiUserBriefSchema.nullable(),
});

// ============================================================================
// COLLECTION ITEM SCHEMAS
// Items within collections (queue, list, library) that wrap content
// ============================================================================

/**
 * Queue item with nested content.
 * Used in queue responses where items wrap content.
 * Note: userId is optional as it can be inferred from the parent queue.
 */
export const queueItemWithContentSchema = z.object({
  id: z.string(),
  queueId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.string(),
  content: contentStandardSchema,
});

/**
 * List item with nested content.
 * Used in list responses where items wrap content.
 */
export const listItemWithContentSchema = z.object({
  id: z.string(),
  listId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.string(),
  content: contentStandardSchema,
});

/**
 * Library item with nested content and reading status.
 * Used in library responses.
 */
export const libraryItemWithContentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  contentId: z.string(),
  addedAt: z.string(),
  readingStatus: ReadingStatusSchema.nullable(),
  content: contentFullSchema,
});

// ============================================================================
// READING STATUS SCHEMAS
// For currently-reading and reading history endpoints
// ============================================================================

/**
 * User content status with nested content.
 * Used for currently-reading and reading status endpoints.
 */
export const userContentStatusWithContentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  contentId: z.string(),
  status: ReadingStatusSchema,
  progress: z.number().nullable(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  content: contentStandardSchema,
});

// ============================================================================
// COLLECTION RESPONSE SCHEMAS
// Full API responses for collection endpoints
// ============================================================================

/**
 * Queue detail response - full queue with items.
 * Used by GET /api/my/queues and similar endpoints.
 */
export const queueWithItemsResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  createdAt: z.string(),
  user: z.object({
    id: z.string(),
    handle: z.string(),
    displayName: z.string(),
  }),
  items: z.array(queueItemWithContentSchema),
  itemCount: z.number(),
  isOwner: z.boolean(),
});

/**
 * List detail response - full list with items.
 * Used by GET /api/lists/[listId] and similar endpoints.
 */
export const listWithItemsResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  isPublic: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  user: apiUserBriefSchema.nullable(),
  items: z.array(listItemWithContentSchema),
  itemCount: z.number(),
  isOwner: z.boolean(),
});

/**
 * Library response with pagination.
 * Used by GET /api/library and similar endpoints.
 */
export const libraryResponseSchema = z.object({
  userId: z.string(),
  items: z.array(libraryItemWithContentSchema),
  stats: z.object({
    totalItems: z.number(),
    reading: z.number(),
    completed: z.number(),
    toRead: z.number(),
  }),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    hasNextPage: z.boolean(),
    hasPreviousPage: z.boolean(),
    totalPages: z.number(),
  }),
});

/**
 * Currently reading response (API version).
 * Used by GET /api/my/currently-reading and similar.
 * Note: Prefixed with 'api' to avoid conflict with content.schemas.ts
 */
export const apiCurrentlyReadingResponseSchema = z.object({
  statuses: z.array(userContentStatusWithContentSchema),
  total: z.number(),
});

// ============================================================================
// FEED/POST SCHEMAS
// Activity feed and post responses
// ============================================================================

/**
 * Post with content and user info.
 * Used in feed responses.
 */
export const postWithContentSchema = z.object({
  id: z.string(),
  userId: z.string(),
  contentId: z.string(),
  actionType: ActionTypeSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  content: contentStandardSchema,
  user: apiUserSchema,
});

/**
 * Feed response with cursor pagination.
 */
export const apiFeedResponseSchema = z.object({
  posts: z.array(postWithContentSchema),
  cursor: z.string().nullable(),
  hasMore: z.boolean(),
});

// ============================================================================
// SEARCH RESPONSE SCHEMAS
// ============================================================================

/**
 * Search result content - flat structure (not wrapped).
 * Search returns content directly, not wrapped in collection items.
 */
export const searchContentResultSchema = contentStandardSchema.extend({
  publishedDate: z.string().nullable(),
});

/**
 * Search response.
 */
export const apiSearchResponseSchema = z.object({
  results: z.array(searchContentResultSchema),
  total: z.number(),
  query: z.string(),
  page: z.number(),
  limit: z.number(),
  hasMore: z.boolean(),
});

// ============================================================================
// SINGLE ITEM OPERATION RESPONSES
// For add/update/delete operations
// ============================================================================

/**
 * Response when adding item to queue.
 */
export const addToQueueResponseSchema = z.object({
  item: queueItemWithContentSchema,
  message: z.string(),
});

/**
 * Response when adding item to list.
 */
export const addToListResponseSchema = z.object({
  item: listItemWithContentSchema,
  message: z.string(),
});

/**
 * Response when adding item to library.
 */
export const addToLibraryResponseSchema = z.object({
  item: libraryItemWithContentSchema,
  message: z.string(),
});

// ============================================================================
// TYPE EXPORTS
// Export inferred types for use throughout the application
// ============================================================================

// Base entities
export type ApiAuthor = z.infer<typeof apiAuthorSchema>;
export type ApiDomain = z.infer<typeof apiDomainSchema>;
export type ApiUserBrief = z.infer<typeof apiUserBriefSchema>;
export type ApiUser = z.infer<typeof apiUserSchema>;

// Content schemas
export type ContentMinimal = z.infer<typeof contentMinimalSchema>;
export type ContentStandard = z.infer<typeof contentStandardSchema>;
export type ContentFull = z.infer<typeof contentFullSchema>;

// Collection items
export type QueueItemWithContent = z.infer<typeof queueItemWithContentSchema>;
export type ListItemWithContent = z.infer<typeof listItemWithContentSchema>;
export type LibraryItemWithContent = z.infer<typeof libraryItemWithContentSchema>;
export type UserContentStatusWithContent = z.infer<typeof userContentStatusWithContentSchema>;

// Collection responses
export type QueueWithItemsResponse = z.infer<typeof queueWithItemsResponseSchema>;
export type ListWithItemsResponse = z.infer<typeof listWithItemsResponseSchema>;
export type LibraryResponse = z.infer<typeof libraryResponseSchema>;
export type ApiCurrentlyReadingResponse = z.infer<typeof apiCurrentlyReadingResponseSchema>;

// Feed/post
export type PostWithContent = z.infer<typeof postWithContentSchema>;
export type ApiFeedResponse = z.infer<typeof apiFeedResponseSchema>;

// Search
export type SearchContentResult = z.infer<typeof searchContentResultSchema>;
export type ApiSearchResponse = z.infer<typeof apiSearchResponseSchema>;

// Operation responses
export type AddToQueueResponse = z.infer<typeof addToQueueResponseSchema>;
export type AddToListResponse = z.infer<typeof addToListResponseSchema>;
export type AddToLibraryResponse = z.infer<typeof addToLibraryResponseSchema>;

// ============================================================================
// HELPER TYPES
// Utility types for common patterns
// ============================================================================

/**
 * Generic collection item - union of all collection item types.
 * Useful when handling items from any collection source.
 */
export type CollectionItemWithContent =
  | QueueItemWithContent
  | ListItemWithContent
  | LibraryItemWithContent;

/**
 * Type guard to check if an item is from a queue.
 */
export function isQueueItem(item: CollectionItemWithContent): item is QueueItemWithContent {
  return 'queueId' in item;
}

/**
 * Type guard to check if an item is from a list.
 */
export function isListItem(item: CollectionItemWithContent): item is ListItemWithContent {
  return 'listId' in item;
}

/**
 * Type guard to check if an item is from the library.
 */
export function isLibraryItem(item: CollectionItemWithContent): item is LibraryItemWithContent {
  return 'readingStatus' in item && !('queueId' in item) && !('listId' in item);
}
