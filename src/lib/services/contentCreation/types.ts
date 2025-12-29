/**
 * Content Creation Service Types
 *
 * Type definitions for the unified content creation service.
 */

import type {
  Content,
  LibraryItem,
  ListItem,
  Post,
  ContentType,
  ActionType
} from '@prisma/client';

/**
 * Parameters for creating content
 */
export interface CreateContentParams {
  title: string;
  type: ContentType | string;
  description?: string;
  url?: string;
  isbn?: string;
  coverImage?: string;
  publishedDate?: Date | string;
  readingTime?: number;
  pages?: number;
  authors?: string[];
  domainName?: string;
}

/**
 * Options for content creation
 */
export interface CreateContentOptions {
  /** Skip duplicate checking (default: false) */
  skipDuplicateCheck?: boolean;
  /** Add content to user's library (default: true for books) */
  addToLibrary?: boolean;
  /** Reading lists to add content to */
  readingLists?: string[];
  /** Enrich metadata from Google Books API for ISBN content */
  enrichFromGoogleBooks?: boolean;
  /** Treat as ISBN-based content (auto-approves domain) */
  isISBN?: boolean;
}

/**
 * Options for content creation with post
 */
export interface CreateContentWithPostOptions extends CreateContentOptions {
  /** Action type for the post (READ, READING, QUEUED, BOUGHT, etc.) */
  actionType: ActionType | string;
}

/**
 * Content with relations included
 */
export interface ContentWithRelations extends Content {
  author?: { id: string; name: string } | null;
  domain?: { id: string; name: string } | null;
  firstCatalogUser?: { name: string; handle: string } | null;
}

/**
 * Result of content creation
 */
export interface ContentCreationResult {
  content: ContentWithRelations;
  isNew: boolean;
  libraryItem?: LibraryItem;
  listItems?: ListItem[];
  post?: Post;
  statusSync?: {
    shouldSync: boolean;
    statusUpdated: boolean;
    queueAction?: 'added' | 'already_exists' | 'none';
    queueId?: string;
  };
}

/**
 * Result of bulk import
 */
export interface BulkImportResult {
  successful: ContentCreationResult[];
  failed: Array<{ item: unknown; error: string }>;
  totalProcessed: number;
  readingListsCreated: string[];
}

/**
 * Metadata extracted from URL or ISBN lookup
 * Note: Accepts both null and undefined since metadataExtractor returns nulls
 */
export interface ExtractedMetadata {
  title?: string | null;
  description?: string | null;
  author?: string | null;
  authors?: string[];
  contentType?: string;
  type?: string;
  publishedDate?: Date | string | null;
  readingTime?: number | null;
  pages?: number | null;
  coverImage?: string | null;
  domainName?: string;
  url?: string;
  isbn?: string | null;
  isISBN?: boolean;
}

/**
 * Item for bulk import
 */
export interface BulkImportItem {
  title: string;
  type?: string;
  description?: string;
  url?: string;
  isbn?: string;
  coverImage?: string;
  publishedDate?: string;
  readingTime?: number;
  pages?: number;
  authors?: string[];
  domainName?: string;
}

/**
 * Options for bulk import
 */
export interface BulkImportOptions {
  addToLibrary?: boolean;
  readingLists?: string[];
  rateLimitMs?: number;
}
