/**
 * Content Data Transformer
 *
 * Transforms canonical API response types to ContentData for UI display.
 *
 * This replaces the complex RawContentItem transformer system with a simpler,
 * type-safe approach that works directly with the Zod-inferred types.
 *
 * ARCHITECTURE:
 * - API routes return canonical response shapes (via responseTransformers.ts)
 * - This module transforms those responses to ContentData for UI components
 * - ContentData includes UI-specific fields (inLibrary, hasRead, wantToRead)
 *
 * USAGE:
 * ```typescript
 * import { toContentData, toContentDataFromCollection } from '~/shared/utils/toContentData';
 *
 * // From search results (flat content)
 * const items = searchResults.map(toContentData);
 *
 * // From collection items (nested content)
 * const items = queueItems.map(toContentDataFromCollection);
 * ```
 */

import type { ReadingStatus, ContentType as PrismaContentType } from '@prisma/client';

import { toContentType, type ContentData, type ContentType } from '../types/content';
import type {
  ContentStandard,
  ContentFull,
  QueueItemWithContent,
  ListItemWithContent,
  LibraryItemWithContent,
  UserContentStatusWithContent,
  PostWithContent,
  CollectionItemWithContent,
} from '../validation/schemas/api-responses.schemas';

// ============================================================================
// TYPE HELPERS
// ============================================================================

/**
 * Convert Prisma ContentType (UPPERCASE) to UI ContentType (lowercase).
 * Uses toContentType for safe validation with fallback to 'article'.
 */
function toLowercaseType(type: PrismaContentType | string): ContentType {
  return toContentType(type);
}

/**
 * Default UI state for content items.
 */
interface UIState {
  inLibrary: boolean;
  hasRead: boolean;
  wantToRead: boolean;
  readingStatus?: ReadingStatus | null;
}

const DEFAULT_UI_STATE: UIState = {
  inLibrary: false,
  hasRead: false,
  wantToRead: false,
  readingStatus: null,
};

// ============================================================================
// CONTENT TRANSFORMERS
// ============================================================================

/**
 * Content input type that accepts both standard and full content,
 * plus optional extended fields that may come from various API responses.
 */
type ContentInput = (ContentStandard | ContentFull) & {
  pages?: number | null;
  publishedDate?: string | null;
};

/**
 * Transform ContentStandard (from API) to ContentData (for UI).
 *
 * Use this for flat content responses like search results.
 *
 * @param content - Content from API response
 * @param uiState - Optional UI state overrides
 * @returns ContentData for UI components
 */
export function toContentData(
  content: ContentInput,
  uiState: Partial<UIState> = {}
): ContentData {
  const mergedState = { ...DEFAULT_UI_STATE, ...uiState };

  // Convert null values from API to undefined for ContentData type
  // eslint-disable-next-line no-undefined
  const nullToUndefined = <T>(value: T | null): T | undefined => value ?? undefined;

  return {
    id: content.id,
    title: content.title,
    type: toLowercaseType(content.type),
    description: nullToUndefined(content.description),
    url: nullToUndefined(content.url),
    coverImage: nullToUndefined(content.coverImage),
    author: nullToUndefined(content.author),
    domain: content.domain?.name,
    readingTime: nullToUndefined(content.readingTime),
    pages: nullToUndefined(content.pages),
    publishedDate: nullToUndefined(content.publishedDate),
    firstCatalogedBy:
      // eslint-disable-next-line no-undefined
      'firstCatalogUser' in content ? (content.firstCatalogUser?.name ?? undefined) : undefined,
    inLibrary: mergedState.inLibrary,
    hasRead: mergedState.hasRead,
    wantToRead: mergedState.wantToRead,
    readingStatus: mergedState.readingStatus,
  };
}

/**
 * Transform a collection item (queue/list/library) to ContentData.
 *
 * Extracts the nested content and applies appropriate UI state.
 *
 * @param item - Collection item with nested content
 * @param uiState - Optional UI state overrides
 * @returns ContentData for UI components
 */
export function toContentDataFromCollection(
  item: CollectionItemWithContent,
  uiState: Partial<UIState> = {}
): ContentData {
  return toContentData(item.content, uiState);
}

// ============================================================================
// SPECIALIZED TRANSFORMERS
// ============================================================================

/**
 * Transform QueueItemWithContent to ContentData.
 */
export function fromQueueItem(
  item: QueueItemWithContent,
  uiState: Partial<UIState> = {}
): ContentData {
  return toContentData(item.content, {
    wantToRead: true, // Items in queue are "want to read"
    ...uiState,
  });
}

/**
 * Transform ListItemWithContent to ContentData.
 */
export function fromListItem(
  item: ListItemWithContent,
  uiState: Partial<UIState> = {}
): ContentData {
  return toContentData(item.content, uiState);
}

/**
 * Transform LibraryItemWithContent to ContentData.
 */
export function fromLibraryItem(item: LibraryItemWithContent): ContentData {
  const readingStatus = item.readingStatus;
  return toContentData(item.content, {
    inLibrary: true,
    hasRead: readingStatus === 'COMPLETED',
    readingStatus,
  });
}

/**
 * Transform UserContentStatusWithContent to ContentData.
 */
export function fromUserContentStatus(item: UserContentStatusWithContent): ContentData {
  return toContentData(item.content, {
    inLibrary: true,
    hasRead: item.status === 'COMPLETED',
    readingStatus: item.status,
  });
}

/**
 * Transform PostWithContent to ContentData.
 */
export function fromPost(post: PostWithContent): ContentData {
  // Determine reading status from action type
  let status: ReadingStatus | null = null;
  if (post.actionType === 'READ') {
    status = 'COMPLETED';
  } else if (post.actionType === 'READING') {
    status = 'READING';
  }

  return toContentData(post.content, {
    hasRead: post.actionType === 'READ',
    inLibrary: post.actionType === 'READ' || post.actionType === 'READING',
    readingStatus: status,
  });
}

// ============================================================================
// BATCH TRANSFORMERS
// ============================================================================

/**
 * Transform array of content to ContentData array.
 */
export function toContentDataArray(
  items: Array<ContentStandard | ContentFull>,
  uiState: Partial<UIState> = {}
): ContentData[] {
  return items.map((item) => toContentData(item, uiState));
}

/**
 * Transform array of queue items to ContentData array.
 */
export function fromQueueItems(
  items: QueueItemWithContent[],
  uiState: Partial<UIState> = {}
): ContentData[] {
  return items.map((item) => fromQueueItem(item, uiState));
}

/**
 * Transform array of list items to ContentData array.
 */
export function fromListItems(
  items: ListItemWithContent[],
  uiState: Partial<UIState> = {}
): ContentData[] {
  return items.map((item) => fromListItem(item, uiState));
}

/**
 * Transform array of library items to ContentData array.
 */
export function fromLibraryItems(items: LibraryItemWithContent[]): ContentData[] {
  return items.map(fromLibraryItem);
}

/**
 * Transform array of user content statuses to ContentData array.
 */
export function fromUserContentStatuses(items: UserContentStatusWithContent[]): ContentData[] {
  return items.map(fromUserContentStatus);
}

// ============================================================================
// FIELD NORMALIZATION (for handling API response variations)
// ============================================================================

/**
 * Raw content shape from API responses with field variations.
 *
 * API responses may use different field names for the same data:
 * - type vs contentType
 * - url vs contentUrl
 * - coverImage vs thumbnailUrl
 * - domain as string vs object
 */
export interface RawContentFields {
  id: string;
  title: string;
  type?: string;
  contentType?: string;
  description?: string | null;
  url?: string | null;
  contentUrl?: string | null;
  coverImage?: string | null;
  thumbnailUrl?: string | null;
  author?: { name: string; id?: string } | null;
  domain?: string | { id?: string; name: string } | null;
  readingTime?: number | null;
  pages?: number | null;
  publishedDate?: string | null;
  createdAt?: string;
  firstCatalogUser?: { name: string } | null;
}

/**
 * Normalized content fields after handling variations.
 */
interface NormalizedFields {
  type: ContentType;
  url: string | null;
  coverImage: string | null;
  domain: { id: string; name: string } | null;
  author: { name: string; id: string } | null;
}

/**
 * Normalize content fields from various API response formats.
 *
 * Handles common field variations:
 * - type/contentType → type (lowercase)
 * - url/contentUrl → url
 * - coverImage/thumbnailUrl → coverImage
 * - domain string/object → domain object
 * - author with optional id → author with id
 *
 * @param content - Raw content from API response
 * @returns Normalized fields ready for transformation
 */
export function normalizeContentFields(content: RawContentFields): NormalizedFields {
  // Type normalization: prefer 'type', fallback to 'contentType', default to 'article'
  // Uses toContentType for safe validation with fallback
  const typeFromContent = content.type ?? content.contentType;
  const type = toContentType(typeFromContent);

  // URL normalization: prefer 'url', fallback to 'contentUrl'
  const urlFromContent = content.url ?? content.contentUrl;
  const url = urlFromContent ?? null;

  // Cover image normalization: prefer 'coverImage', fallback to 'thumbnailUrl'
  const coverFromContent = content.coverImage ?? content.thumbnailUrl;
  const coverImage = coverFromContent ?? null;

  // Domain normalization: convert string to object format
  const rawDomain = content.domain;
  let domain: { id: string; name: string } | null = null;
  if (rawDomain) {
    if (typeof rawDomain === 'string') {
      domain = { id: '', name: rawDomain };
    } else {
      domain = { id: rawDomain.id ?? '', name: rawDomain.name };
    }
  }

  // Author normalization: ensure id is always present
  const rawAuthor = content.author;
  const author = rawAuthor ?
    { name: rawAuthor.name, id: rawAuthor.id ?? '' } :
    null;

  return { type, url, coverImage, domain, author };
}

/**
 * Collection item with raw content (before normalization).
 *
 * Represents items from queue, list, or library API responses
 * where the content may have field variations.
 */
export interface RawCollectionItem {
  content: RawContentFields;
  addedAt: string;
  position?: string;
}

/**
 * Transform any collection item (queue/list/library) to ContentData with automatic field normalization.
 *
 * This is the preferred method for transforming collection items - it handles all field
 * variations automatically and produces consistent ContentData output.
 *
 * @param item - Collection item with nested raw content
 * @param uiState - Optional UI state overrides
 * @returns ContentData for UI components
 *
 * @example
 * ```typescript
 * // Transform queue items
 * const items = queueResponse.items.map(item =>
 *   fromRawCollectionItem(item, { wantToRead: true })
 * );
 *
 * // Transform library items
 * const items = libraryResponse.items.map(item =>
 *   fromRawCollectionItem(item, { inLibrary: true })
 * );
 * ```
 */
export function fromRawCollectionItem(
  item: RawCollectionItem,
  uiState: Partial<UIState> = {}
): ContentData {
  const content = item.content;
  const normalized = normalizeContentFields(content);
  const mergedState = { ...DEFAULT_UI_STATE, ...uiState };

  // eslint-disable-next-line no-undefined
  const nullToUndefined = <T>(value: T | null): T | undefined => value ?? undefined;

  return {
    id: content.id,
    title: content.title,
    type: normalized.type,
    description: nullToUndefined(content.description),
    url: nullToUndefined(normalized.url),
    coverImage: nullToUndefined(normalized.coverImage),
    author: nullToUndefined(normalized.author),
    domain: normalized.domain?.name,
    readingTime: nullToUndefined(content.readingTime),
    pages: nullToUndefined(content.pages),
    publishedDate: nullToUndefined(content.publishedDate),
    firstCatalogedBy: nullToUndefined(content.firstCatalogUser?.name),
    inLibrary: mergedState.inLibrary,
    hasRead: mergedState.hasRead,
    wantToRead: mergedState.wantToRead,
    readingStatus: mergedState.readingStatus,
  };
}

/**
 * Transform array of raw collection items to ContentData array.
 *
 * Batch version of fromRawCollectionItem for convenience.
 *
 * @param items - Array of collection items with nested raw content
 * @param uiState - Optional UI state overrides (applied to all items)
 * @returns Array of ContentData for UI components
 *
 * @example
 * ```typescript
 * const { items, loading } = useContentList({
 *   fetcher: () => apiClient.getQueue(),
 *   transform: (data) => fromRawCollectionItems(data.items ?? [], { wantToRead: true }),
 * });
 * ```
 */
export function fromRawCollectionItems(
  items: RawCollectionItem[],
  uiState: Partial<UIState> = {}
): ContentData[] {
  return items.map((item) => fromRawCollectionItem(item, uiState));
}

// ============================================================================
// READING HISTORY UTILITIES
// ============================================================================

/**
 * ContentData with timestamp for sorting purposes.
 * Used internally by reading history features.
 */
export interface ContentDataWithTimestamp extends ContentData {
  _updatedAt: string;
}

/**
 * Input type for status items from the API.
 * Matches the shape returned by getAllContentStatuses.
 */
export interface StatusItemInput {
  status: string;
  createdAt: string;
  updatedAt: string;
  content: RawContentFields;
}

/**
 * Transform a status item to ContentData with timestamp preserved.
 * The timestamp is used for sorting reading history by most recent activity.
 *
 * @param item - Status item from API
 * @returns ContentData with _updatedAt field for sorting
 */
export function fromStatusItemWithTimestamp(item: StatusItemInput): ContentDataWithTimestamp {
  const content = item.content;
  const status = item.status as ReadingStatus;
  const normalized = normalizeContentFields(content);

  // eslint-disable-next-line no-undefined
  const nullToUndefined = <T>(value: T | null): T | undefined => value ?? undefined;

  const result: ContentData = {
    id: content.id,
    title: content.title,
    type: normalized.type,
    description: nullToUndefined(content.description),
    url: nullToUndefined(normalized.url),
    coverImage: nullToUndefined(normalized.coverImage),
    author: nullToUndefined(normalized.author),
    domain: normalized.domain?.name,
    readingTime: nullToUndefined(content.readingTime),
    pages: nullToUndefined(content.pages),
    publishedDate: nullToUndefined(content.publishedDate),
    firstCatalogedBy: nullToUndefined(content.firstCatalogUser?.name),
    inLibrary: true,
    hasRead: status === 'COMPLETED',
    wantToRead: status === 'NONE',
    readingStatus: status,
  };

  return {
    ...result,
    _updatedAt: item.updatedAt,
  };
}

/**
 * Transform array of status items to ContentData array with timestamps.
 *
 * @param items - Array of status items from API
 * @returns Array of ContentData with _updatedAt for sorting
 */
export function fromStatusItemsWithTimestamp(items: StatusItemInput[]): ContentDataWithTimestamp[] {
  return items.map(fromStatusItemWithTimestamp);
}

/**
 * Deduplicate by content ID, keeping the most recently updated item.
 * Used for reading history where items may appear in multiple statuses.
 *
 * @param items - Array of ContentData with timestamps
 * @returns Deduplicated array keeping most recent per ID
 */
export function deduplicateByUpdatedAt(items: ContentDataWithTimestamp[]): ContentDataWithTimestamp[] {
  const byId = new Map<string, ContentDataWithTimestamp>();

  for (const item of items) {
    const existing = byId.get(item.id);
    if (!existing || item._updatedAt > existing._updatedAt) {
      byId.set(item.id, item);
    }
  }

  return [...byId.values()];
}

/**
 * Strip timestamp field from ContentData.
 * Use after sorting to get clean ContentData array.
 *
 * @param items - Array with timestamps
 * @returns Clean ContentData array
 */
export function stripTimestamps(items: ContentDataWithTimestamp[]): ContentData[] {
  return items.map(({ _updatedAt, ...rest }) => rest);
}

/**
 * Transform array of posts to ContentData array.
 */
export function fromPosts(posts: PostWithContent[]): ContentData[] {
  return posts.map(fromPost);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Deduplicate content items by ID, keeping first occurrence.
 */
export function deduplicateById(items: ContentData[]): ContentData[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

/**
 * Check if content item has valid required fields.
 */
export function isValidContentData(item: Partial<ContentData>): item is ContentData {
  return Boolean(item.id && item.title && item.type);
}

/**
 * Normalize domain from various API formats.
 *
 * API responses may return domain as:
 * - string (e.g., "example.com")
 * - object with name (e.g., { id: "1", name: "example.com" })
 * - null/undefined
 *
 * @param domain - Domain in various formats
 * @returns Normalized domain string or undefined
 */
export function normalizeDomain(domain: string | { name: string } | null | undefined): string | undefined {
  if (!domain) {
    // eslint-disable-next-line no-undefined
    return undefined;
  }

  if (typeof domain === 'string') {
    return domain;
  }

  return domain.name;
}
