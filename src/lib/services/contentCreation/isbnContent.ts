/**
 * ISBN Content Creation
 *
 * Handles creation of ISBN-based content (books).
 * ISBN content has special handling:
 * - Domains are auto-approved (trusted source)
 * - Google Books URLs are generated automatically
 * - Default to adding to library
 */

import type { PrismaClient, ContentType } from '@prisma/client';

import {
  generateBookUrl,
  normalizeContentType,
  findOrCreateAuthor,
  findContentByIsbn,
  handleLibraryAndLists
} from './helpers';
import type {
  CreateContentParams,
  CreateContentOptions,
  ContentCreationResult,
  ContentWithRelations
} from './types';

import { parsePublishedDate } from '~/shared/utils/dateUtils';

// ============================================================================
// DOMAIN HELPERS (ISBN-specific)
// ============================================================================

/**
 * Find or create a domain for ISBN content
 * ISBN domains are auto-approved as trusted sources
 */
async function findOrCreateIsbnDomain(
  db: PrismaClient,
  domainName: string | undefined,
  contentType: ContentType
): Promise<string | null> {
  if (!domainName?.trim()) {
    return null;
  }

  const normalizedName = domainName.toLowerCase().replace(/^www\./, '').trim();

  // Check existing domains (including aliases)
  const domain = await db.domain.findFirst({
    where: {
      OR: [
        { name: normalizedName },
        { aliases: { some: { alias: normalizedName } } }
      ]
    }
  });

  if (domain) {
    return domain.id;
  }

  // ISBN content: auto-create and auto-approve domains (trusted source)
  const newDomain = await db.domain.create({
    data: {
      name: normalizedName,
      type: contentType === 'BOOK' ? 'BOOK_SELLER' : 'BOOK_PLATFORM',
      status: 'APPROVED',
      isBlocked: false
    }
  });

  return newDomain.id;
}

// ============================================================================
// EXISTING CONTENT HANDLER
// ============================================================================

/**
 * Handle returning existing content with library/list additions
 */
async function handleExistingContent(
  db: PrismaClient,
  existing: ContentWithRelations,
  userId: string,
  options: { addToLib: boolean; readingLists: string[] }
): Promise<ContentCreationResult> {
  const result: ContentCreationResult = {
    content: existing,
    isNew: false
  };

  // Still add to library and lists if requested
  const libraryResult = await handleLibraryAndLists(db, userId, existing.id, {
    addToLibrary: options.addToLib,
    readingLists: options.readingLists
  });

  result.libraryItem = libraryResult.libraryItem;
  result.listItems = libraryResult.listItems;

  return result;
}

// ============================================================================
// MAIN CREATION FUNCTION
// ============================================================================

/**
 * Create content from ISBN
 *
 * @param db - Prisma client
 * @param params - Content creation parameters (must include isbn)
 * @param userId - ID of the user creating the content
 * @param options - Optional configuration
 * @returns ContentCreationResult
 */
export async function createIsbnContent(
  db: PrismaClient,
  params: CreateContentParams & { isbn: string },
  userId: string,
  options: CreateContentOptions = {}
): Promise<ContentCreationResult> {
  const {
    skipDuplicateCheck = false,
    addToLibrary: shouldAddToLibrary,
    readingLists = []
  } = options;

  const normalizedType = normalizeContentType(params.type);
  const isBook = normalizedType === 'BOOK';

  // Default addToLibrary to true for books
  const addToLib = shouldAddToLibrary ?? isBook;

  // Check for existing content by ISBN (unless skipped)
  if (!skipDuplicateCheck) {
    const existing = await findContentByIsbn(db, params.isbn);
    if (existing) {
      return handleExistingContent(db, existing, userId, { addToLib, readingLists });
    }
  }

  // Resolve domain (auto-approved for ISBN)
  const domainId = await findOrCreateIsbnDomain(db, params.domainName, normalizedType);

  // Resolve author
  const authorId = await findOrCreateAuthor(db, params.authors);

  // Generate Google Books URL if no explicit URL provided
  const contentUrl = params.url ?? generateBookUrl(params.isbn);

  // Create content
  const content = await db.content.create({
    data: {
      title: params.title.trim(),
      description: params.description?.trim() ?? null,
      type: normalizedType,
      url: contentUrl,
      isbn: params.isbn,
      coverImage: params.coverImage ?? null,
      publishedDate: parsePublishedDate(params.publishedDate),
      readingTime: params.readingTime ?? null,
      pages: params.pages ?? null,
      domainId,
      authorId,
      firstCatalogedBy: userId
    },
    include: {
      author: true,
      domain: true,
      firstCatalogUser: { select: { name: true, handle: true } }
    }
  });

  const result: ContentCreationResult = {
    content,
    isNew: true
  };

  // Add to library and lists
  const libraryResult = await handleLibraryAndLists(db, userId, content.id, {
    addToLibrary: addToLib,
    readingLists
  });

  result.libraryItem = libraryResult.libraryItem;
  result.listItems = libraryResult.listItems;

  return result;
}
