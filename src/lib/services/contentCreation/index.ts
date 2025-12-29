/**
 * Content Creation Service
 *
 * Unified service for all content creation operations.
 * Routes to specialized handlers based on content type:
 * - ISBN content: Auto-approved domains, Google Books URLs
 * - URL content: Domain validation required
 *
 * @example
 * ```typescript
 * import { createContent, createContentWithPost, bulkImport } from '~/lib/services/contentCreation';
 *
 * // Create content (auto-routes to ISBN or URL handler)
 * const result = await createContent(db, { title: 'Book', isbn: '1234567890' }, userId);
 *
 * // Create with post and status sync
 * const result = await createContentWithPost(db, params, userId, { actionType: 'READING' });
 *
 * // Bulk import
 * const result = await bulkImport(db, items, userId, { addToLibrary: true });
 * ```
 */

import type { PrismaClient, ActionType } from '@prisma/client';


import {
  normalizeContentType,
  nullToUndefined
} from './helpers';
import { createIsbnContent } from './isbnContent';
import { createManualContent } from './manualContent';
import type {
  CreateContentParams,
  CreateContentOptions,
  CreateContentWithPostOptions,
  ContentCreationResult,
  BulkImportResult,
  ExtractedMetadata,
  BulkImportItem,
  BulkImportOptions
} from './types';
import { createUrlContent } from './urlContent';

import type { ApiResponseError } from '~/shared/types/api';
import { syncActionToStatus } from '~/shared/utils/contentUtils';

// Re-export types
export type {
  CreateContentParams,
  CreateContentOptions,
  CreateContentWithPostOptions,
  ContentCreationResult,
  ContentWithRelations,
  BulkImportResult,
  ExtractedMetadata,
  BulkImportItem,
  BulkImportOptions
} from './types';

// Re-export helpers that may be useful externally
export {
  generateBookUrl,
  findExistingContent,
  findOrCreateAuthor,
  nullToUndefined
} from './helpers';

// ============================================================================
// UNIFIED CONTENT CREATION
// ============================================================================

/**
 * Create content (routes to ISBN or URL handler based on params)
 *
 * @param db - Prisma client
 * @param params - Content creation parameters
 * @param userId - ID of the user creating the content
 * @param options - Optional configuration
 * @returns ContentCreationResult or ApiResponseError
 */
export async function createContent(
  db: PrismaClient,
  params: CreateContentParams,
  userId: string,
  options: CreateContentOptions = {}
): Promise<ContentCreationResult | ApiResponseError> {
  // Route to ISBN handler if ISBN is provided
  if (params.isbn) {
    return createIsbnContent(
      db,
      { ...params, isbn: params.isbn },
      userId,
      options
    );
  }

  // Route to URL handler if URL is provided
  if (params.url) {
    return createUrlContent(
      db,
      { ...params, url: params.url },
      userId,
      options
    );
  }

  // Neither ISBN nor URL - handle manual content creation
  // This supports creating content with just title/type/domainName
  return createManualContent(db, params, userId, options);
}

// ============================================================================
// CONTENT WITH POST
// ============================================================================

/**
 * Normalize action type to uppercase
 */
function normalizeActionType(actionType: ActionType | string): ActionType {
  return actionType.toUpperCase() as ActionType;
}

/**
 * Create content with an associated post and status sync
 *
 * @param db - Prisma client
 * @param params - Content creation parameters
 * @param userId - ID of the user creating the content
 * @param options - Options including actionType for the post
 * @returns ContentCreationResult or ApiResponseError
 */
export async function createContentWithPost(
  db: PrismaClient,
  params: CreateContentParams,
  userId: string,
  options: CreateContentWithPostOptions
): Promise<ContentCreationResult | ApiResponseError> {
  const { actionType, ...createOptions } = options;
  const normalizedActionType = normalizeActionType(actionType);

  // First, create the content
  const contentResult = await createContent(db, params, userId, createOptions);

  // If error, return it
  if ('error' in contentResult) {
    return contentResult;
  }

  // Check for duplicate post
  const existingPost = await db.post.findFirst({
    where: {
      userId,
      contentId: contentResult.content.id,
      actionType: normalizedActionType
    }
  });

  if (existingPost) {
    // Return existing post info but don't error
    contentResult.post = existingPost;
    return contentResult;
  }

  // Create the post
  const post = await db.post.create({
    data: {
      userId,
      contentId: contentResult.content.id,
      actionType: normalizedActionType
    }
  });

  contentResult.post = post;

  // Sync action to user content status
  const statusSync = await syncActionToStatus({
    userId,
    contentId: contentResult.content.id,
    actionType: normalizedActionType,
    prisma: db
  });

  contentResult.statusSync = statusSync;

  return contentResult;
}

// ============================================================================
// METADATA IMPORT
// ============================================================================

/**
 * Import content from extracted metadata (URL/ISBN scraping result)
 *
 * @param db - Prisma client
 * @param metadata - Extracted metadata from URL or ISBN lookup
 * @param userId - ID of the user importing the content
 * @param actionType - Optional action type for post creation
 * @returns ContentCreationResult or ApiResponseError
 */
export async function importFromMetadata(
  db: PrismaClient,
  metadata: ExtractedMetadata,
  userId: string,
  actionType?: ActionType | string
): Promise<ContentCreationResult | ApiResponseError> {
  // Resolve title with fallback chain
  const titleFromMeta = nullToUndefined(metadata.title) ?? metadata.url;
  const resolvedTitle = titleFromMeta ?? 'Untitled';

  // Resolve content type with fallback chain
  const typeFromMeta = metadata.contentType ?? metadata.type;
  const resolvedType = normalizeContentType(typeFromMeta ?? 'ARTICLE');

  // Build authors array from metadata
  const authorFromMeta = nullToUndefined(metadata.author);
  const authorsArray = metadata.authors ?? (authorFromMeta ? [authorFromMeta] : []);

  const params: CreateContentParams = {
    title: resolvedTitle,
    type: resolvedType,
    description: nullToUndefined(metadata.description),
    url: metadata.url,
    isbn: nullToUndefined(metadata.isbn),
    coverImage: nullToUndefined(metadata.coverImage),
    publishedDate: nullToUndefined(metadata.publishedDate),
    readingTime: nullToUndefined(metadata.readingTime),
    pages: nullToUndefined(metadata.pages),
    authors: authorsArray,
    domainName: metadata.domainName
  };

  const options: CreateContentOptions = {
    isISBN: metadata.isISBN ?? Boolean(metadata.isbn)
  };

  if (actionType) {
    return createContentWithPost(db, params, userId, {
      ...options,
      actionType
    });
  }

  return createContent(db, params, userId, options);
}

// ============================================================================
// BULK IMPORT
// ============================================================================

/** Default rate limit between bulk import items (ms) */
const DEFAULT_RATE_LIMIT_MS = 100;

/**
 * Bulk import multiple content items
 *
 * @param db - Prisma client
 * @param items - Array of items to import
 * @param userId - ID of the user importing
 * @param options - Bulk import options
 * @returns BulkImportResult with success/failure counts
 */
export async function bulkImport(
  db: PrismaClient,
  items: BulkImportItem[],
  userId: string,
  options: BulkImportOptions = {}
): Promise<BulkImportResult> {
  const {
    addToLibrary: shouldAddToLib = true,
    readingLists = [],
    rateLimitMs = DEFAULT_RATE_LIMIT_MS
  } = options;

  const successful: ContentCreationResult[] = [];
  const failed: Array<{ item: unknown; error: string }> = [];
  const createdLists = new Set<string>();

  for (const item of items) {
    // Rate limiting
    const itemIndex = successful.length + failed.length;
    if (rateLimitMs > 0 && itemIndex > 0) {
      await new Promise((resolve) => setTimeout(resolve, rateLimitMs));
    }

    const params: CreateContentParams = {
      title: item.title,
      type: normalizeContentType(item.type ?? 'BOOK'),
      description: item.description,
      url: item.url,
      isbn: item.isbn,
      coverImage: item.coverImage,
      publishedDate: item.publishedDate,
      readingTime: item.readingTime,
      pages: item.pages,
      authors: item.authors,
      domainName: item.domainName
    };

    const result = await createContent(db, params, userId, {
      addToLibrary: shouldAddToLib,
      readingLists,
      isISBN: Boolean(item.isbn)
    });

    if ('error' in result) {
      failed.push({ item, error: result.error });
    } else {
      successful.push(result);

      // Track created lists
      if (result.listItems && result.listItems.length > 0) {
        createdLists.add('list');
      }
    }
  }

  return {
    successful,
    failed,
    totalProcessed: items.length,
    readingListsCreated: [...createdLists]
  };
}
