/**
 * URL Content Creation
 *
 * Handles creation of URL-based content (articles, papers, etc.).
 * URL content has domain validation:
 * - Domains must be pre-registered and approved
 * - Blocked/pending domains return appropriate errors
 */

import type { PrismaClient } from '@prisma/client';

import {
  normalizeContentType,
  findOrCreateAuthor,
  findContentByUrl,
  handleLibraryAndLists,
  HTTP_STATUS
} from './helpers';
import type {
  CreateContentParams,
  CreateContentOptions,
  ContentCreationResult,
  ContentWithRelations
} from './types';

import type { ApiResponseError } from '~/shared/types/api';
import { parsePublishedDate } from '~/shared/utils/dateUtils';
import { isDomainAllowed, getDomainBlockMessage } from '~/shared/utils/domainFilter';

// ============================================================================
// DOMAIN HELPERS (URL-specific)
// ============================================================================

/**
 * Validate domain access for URL-based content
 */
async function validateUrlDomain(url: string): Promise<ApiResponseError | null> {
  const domainCheck = await isDomainAllowed(url);
  if (domainCheck.allowed) {
    return null;
  }

  const isWarning = domainCheck.messageType === 'warning';
  const statusCode = isWarning ? HTTP_STATUS.ACCEPTED : HTTP_STATUS.FORBIDDEN;
  const errorCode = isWarning ? 'DOMAIN_PENDING_REVIEW' : 'DOMAIN_BLOCKED';

  // Include reason at top level for backwards compatibility
  return {
    error: getDomainBlockMessage(domainCheck),
    status: statusCode,
    timestamp: new Date().toISOString(),
    code: errorCode,
    messageType: domainCheck.messageType,
    reason: domainCheck.reason,
    details: {
      domain: domainCheck.domain,
      reason: domainCheck.reason,
      domainId: domainCheck.domainId
    }
  } as ApiResponseError;
}

/**
 * Find or create a domain for URL content
 * URL domains must be pre-registered and approved
 */
async function findUrlDomain(
  db: PrismaClient,
  domainName: string | undefined
): Promise<{ domainId: string | null; error: ApiResponseError | null }> {
  if (!domainName?.trim()) {
    return { domainId: null, error: null };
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

  // Domain doesn't exist - must be pre-registered for URL content
  if (!domain) {
    const error: ApiResponseError = {
      error: `Domain '${normalizedName}' is not registered. Please contact an administrator.`,
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
      timestamp: new Date().toISOString(),
      code: 'DOMAIN_NOT_REGISTERED',
      details: { domain: normalizedName }
    };
    return { domainId: null, error };
  }

  // Check approval status
  if (domain.status !== 'APPROVED') {
    const isBlocked = domain.isBlocked || domain.status === 'DENIED';
    const statusCode = isBlocked ? HTTP_STATUS.FORBIDDEN : HTTP_STATUS.ACCEPTED;
    const errorCode = isBlocked ? 'DOMAIN_BLOCKED' : 'DOMAIN_PENDING_REVIEW';
    const reasonValue = domain.status.toLowerCase();

    let errorMessage = '';
    if (domain.isBlocked) {
      errorMessage = `The domain "${normalizedName}" is blocked.`;
    } else if (domain.status === 'DENIED') {
      errorMessage = `The domain "${normalizedName}" has been denied.`;
    } else {
      errorMessage = `The domain "${normalizedName}" is pending review.`;
    }

    // Include reason at top level for backwards compatibility
    const error = {
      error: errorMessage,
      status: statusCode,
      timestamp: new Date().toISOString(),
      code: errorCode,
      messageType: isBlocked ? 'error' : 'warning',
      reason: reasonValue,
      details: {
        domain: normalizedName,
        reason: reasonValue,
        domainId: domain.id
      }
    } as ApiResponseError;
    return { domainId: null, error };
  }

  return { domainId: domain.id, error: null };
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
 * Create content from URL
 *
 * @param db - Prisma client
 * @param params - Content creation parameters (must include url)
 * @param userId - ID of the user creating the content
 * @param options - Optional configuration
 * @returns ContentCreationResult or ApiResponseError
 */
export async function createUrlContent(
  db: PrismaClient,
  params: CreateContentParams & { url: string },
  userId: string,
  options: CreateContentOptions = {}
): Promise<ContentCreationResult | ApiResponseError> {
  const {
    skipDuplicateCheck = false,
    addToLibrary: shouldAddToLibrary,
    readingLists = []
  } = options;

  const normalizedType = normalizeContentType(params.type);
  const isBook = normalizedType === 'BOOK';

  // Default addToLibrary to true for books only
  const addToLib = shouldAddToLibrary ?? isBook;

  // Validate domain access
  const domainError = await validateUrlDomain(params.url);
  if (domainError) {
    return domainError;
  }

  // Check for existing content by URL (unless skipped)
  if (!skipDuplicateCheck) {
    const existing = await findContentByUrl(db, params.url);
    if (existing) {
      return handleExistingContent(db, existing, userId, { addToLib, readingLists });
    }
  }

  // Resolve domain
  const domainResult = await findUrlDomain(db, params.domainName);
  if (domainResult.error) {
    return domainResult.error;
  }

  // Resolve author
  const authorId = await findOrCreateAuthor(db, params.authors);

  // Create content
  const content = await db.content.create({
    data: {
      title: params.title.trim(),
      description: params.description?.trim() ?? null,
      type: normalizedType,
      url: params.url,
      isbn: params.isbn ?? null,
      coverImage: params.coverImage ?? null,
      publishedDate: parsePublishedDate(params.publishedDate),
      readingTime: params.readingTime ?? null,
      pages: params.pages ?? null,
      domainId: domainResult.domainId,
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
