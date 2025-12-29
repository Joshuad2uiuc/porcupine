/**
 * Manual Content Creation
 *
 * Handles creation of content without URL or ISBN.
 * Used for manually entered content where user provides title and type.
 * Domain is resolved by name lookup (must be pre-registered and approved).
 */

import type { PrismaClient } from '@prisma/client';

import {
  normalizeContentType,
  findOrCreateAuthor,
  handleLibraryAndLists,
  HTTP_STATUS
} from './helpers';
import type {
  CreateContentParams,
  CreateContentOptions,
  ContentCreationResult
} from './types';

import type { ApiResponseError } from '~/shared/types/api';
import { parsePublishedDate } from '~/shared/utils/dateUtils';

// ============================================================================
// DOMAIN HELPERS (Manual content)
// ============================================================================

/**
 * Find domain by name for manual content creation
 * Domain must exist and be approved
 */
export async function findOrCreateManualDomain(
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

  // Domain doesn't exist - must be pre-registered for manual content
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
// MAIN CREATION FUNCTION
// ============================================================================

/**
 * Create content manually (without URL or ISBN)
 *
 * @param db - Prisma client
 * @param params - Content creation parameters
 * @param userId - ID of the user creating the content
 * @param options - Optional configuration
 * @returns ContentCreationResult or ApiResponseError
 */
export async function createManualContent(
  db: PrismaClient,
  params: CreateContentParams,
  userId: string,
  options: CreateContentOptions = {}
): Promise<ContentCreationResult | ApiResponseError> {
  const {
    addToLibrary: shouldAddToLibrary,
    readingLists = []
  } = options;

  const normalizedType = normalizeContentType(params.type);
  const isBook = normalizedType === 'BOOK';

  // Default addToLibrary to true for books only
  const addToLib = shouldAddToLibrary ?? isBook;

  // Resolve domain
  const domainResult = await findOrCreateManualDomain(db, params.domainName);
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
      url: null,
      isbn: null,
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
