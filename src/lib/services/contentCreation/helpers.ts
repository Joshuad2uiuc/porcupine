/**
 * Content Creation Helpers
 *
 * Shared utilities for content creation operations.
 */

import type { PrismaClient, LibraryItem, ListItem, ContentType } from '@prisma/client';

import type { ContentWithRelations } from './types';

// ============================================================================
// CONSTANTS
// ============================================================================

export const GOOGLE_BOOKS_URL_PREFIX = 'https://books.google.com/books?vid=ISBN:';

/** HTTP status codes used in error responses */
export const HTTP_STATUS = {
  ACCEPTED: 202,
  FORBIDDEN: 403,
  UNPROCESSABLE_ENTITY: 422
} as const;

// ============================================================================
// TYPE CONVERSION HELPERS
// ============================================================================

/**
 * Convert null to undefined for optional fields
 * Used when converting between interfaces that use null vs undefined
 */
export function nullToUndefined<T>(value: T | null | undefined): T | undefined {
  if (value === null || value === undefined) { // eslint-disable-line no-undefined
    return; // Returns undefined
  }
  return value;
}

// ============================================================================
// NORMALIZATION HELPERS
// ============================================================================

/**
 * Generate a Google Books URL for an ISBN
 */
export function generateBookUrl(isbn: string): string {
  return `${GOOGLE_BOOKS_URL_PREFIX}${isbn}`;
}

/**
 * Normalize content type to uppercase
 */
export function normalizeContentType(type: ContentType | string): ContentType {
  return type.toUpperCase() as ContentType;
}

// ============================================================================
// AUTHOR HELPERS
// ============================================================================

/**
 * Find or create an author by name
 */
export async function findOrCreateAuthor(
  db: PrismaClient,
  authors?: string[]
): Promise<string | null> {
  // Validate authors array
  const hasValidAuthors = authors && Array.isArray(authors) && authors.length > 0;
  if (!hasValidAuthors) {
    return null;
  }

  const authorName = authors[0];
  // Validate author name
  const isValidName = authorName && typeof authorName === 'string';
  const hasTrimmedContent = isValidName && authorName.trim();
  if (!hasTrimmedContent) {
    return null;
  }

  const trimmedName = authorName.trim();

  // Try case-insensitive search first
  let author = await db.author.findFirst({
    where: { name: { equals: trimmedName, mode: 'insensitive' } }
  });

  // Create if not found
  author ??= await db.author.create({
    data: { name: trimmedName }
  });

  return author.id;
}

// ============================================================================
// CONTENT LOOKUP HELPERS
// ============================================================================

/**
 * Find existing content by ISBN
 */
export async function findContentByIsbn(
  db: PrismaClient,
  isbn: string
): Promise<ContentWithRelations | null> {
  return db.content.findFirst({
    where: { isbn, deletedAt: null },
    include: {
      author: true,
      domain: true,
      firstCatalogUser: { select: { name: true, handle: true } }
    }
  });
}

/**
 * Find existing content by URL
 */
export async function findContentByUrl(
  db: PrismaClient,
  url: string
): Promise<ContentWithRelations | null> {
  return db.content.findFirst({
    where: { url, deletedAt: null },
    include: {
      author: true,
      domain: true,
      firstCatalogUser: { select: { name: true, handle: true } }
    }
  });
}

/**
 * Find existing content by ISBN or URL (ISBN takes priority)
 */
export async function findExistingContent(
  db: PrismaClient,
  isbn?: string,
  url?: string
): Promise<ContentWithRelations | null> {
  // Check by ISBN first (more reliable for books)
  if (isbn) {
    const byIsbn = await findContentByIsbn(db, isbn);
    if (byIsbn) {
      return byIsbn;
    }
  }

  // Then check by URL
  if (url) {
    const byUrl = await findContentByUrl(db, url);
    if (byUrl) {
      return byUrl;
    }
  }

  return null;
}

// ============================================================================
// LIBRARY & LIST HELPERS
// ============================================================================

/**
 * Add content to user's library
 */
export async function addToLibrary(
  db: PrismaClient,
  userId: string,
  contentId: string
): Promise<LibraryItem> {
  // Upsert to handle race conditions
  return db.libraryItem.upsert({
    where: {
      userId_contentId: { userId, contentId }
    },
    update: {},
    create: {
      userId,
      contentId
    }
  });
}

/**
 * Find or create a reading list and add content to it
 */
export async function addToReadingList(
  db: PrismaClient,
  userId: string,
  contentId: string,
  listName: string
): Promise<ListItem | null> {
  // Find or create the list
  let list = await db.list.findFirst({
    where: {
      userId,
      name: listName
    }
  });

  list ??= await db.list.create({
    data: {
      userId,
      name: listName,
      isPublic: false
    }
  });

  // Check if content is already in list
  const existing = await db.listItem.findUnique({
    where: {
      listId_contentId: { listId: list.id, contentId }
    }
  });

  if (existing) {
    return existing;
  }

  // Find the next position
  const lastItem = await db.listItem.findFirst({
    where: { listId: list.id },
    orderBy: { position: 'desc' }
  });

  const lastPositionNum = lastItem?.position ? Number.parseInt(lastItem.position, 10) : 0;
  const newPosition = String(lastPositionNum + 1);

  return db.listItem.create({
    data: {
      listId: list.id,
      contentId,
      position: newPosition
    }
  });
}

/**
 * Add content to library and reading lists based on options
 */
export async function handleLibraryAndLists(
  db: PrismaClient,
  userId: string,
  contentId: string,
  options: {
    addToLibrary?: boolean;
    readingLists?: string[];
  }
): Promise<{ libraryItem?: LibraryItem; listItems?: ListItem[] }> {
  const result: { libraryItem?: LibraryItem; listItems?: ListItem[] } = {};

  if (options.addToLibrary) {
    result.libraryItem = await addToLibrary(db, userId, contentId);
  }

  if (options.readingLists && options.readingLists.length > 0) {
    result.listItems = [];
    for (const listName of options.readingLists) {
      const listItem = await addToReadingList(db, userId, contentId, listName);
      if (listItem) {
        result.listItems.push(listItem);
      }
    }
  }

  return result;
}
