/**
 * Content API Helper Functions
 *
 * This module contains helper functions for the content API route
 * to reduce complexity and improve maintainability.
 */

import type { ContentType, Prisma } from '@prisma/client';

import { HTTP_STATUS_ACCEPTED, HTTP_STATUS_FORBIDDEN } from '~/shared/constants/api';
import type { ApiResponseError } from '~/shared/types/api';
import type { DomainFilterResult } from '~/shared/utils/domainFilter';
import { getDomainBlockMessage, isDomainAllowed } from '~/shared/utils/domainFilter';

/**
 * Creates a standardized domain error response
 */
function buildDomainErrorResponse(domainCheck: DomainFilterResult): ApiResponseError {
  const isWarning = domainCheck.messageType === 'warning';
  const statusCode = isWarning ? HTTP_STATUS_ACCEPTED : HTTP_STATUS_FORBIDDEN;
  const errorCode = isWarning ? 'DOMAIN_PENDING_REVIEW' : 'DOMAIN_BLOCKED';

  return {
    error: getDomainBlockMessage(domainCheck),
    status: statusCode,
    timestamp: new Date().toISOString(),
    code: errorCode,
    messageType: domainCheck.messageType,
    details: {
      domain: domainCheck.domain,
      reason: domainCheck.reason,
      domainId: domainCheck.domainId
    }
  };
}

/**
 * Validates domain access for URL-based content
 * Returns an error response if domain is blocked or not registered
 */
export async function validateDomainAccess(
  url: string,
  isISBN: boolean
): Promise<ApiResponseError | null> {
  // Only check domain filtering for URL-based content
  if (!url || isISBN) {
    return null;
  }

  const domainCheck = await isDomainAllowed(url);
  if (!domainCheck.allowed) {
    return buildDomainErrorResponse(domainCheck);
  }

  return null;
}

/**
 * Creates an error response for unapproved domain status
 */
function createDomainStatusError(
  domain: { status: string; isBlocked: boolean; id: string },
  domainName: string
): ApiResponseError {
  const isBlocked = domain.isBlocked || domain.status === 'DENIED';
  const statusCode = isBlocked ? HTTP_STATUS_FORBIDDEN : HTTP_STATUS_ACCEPTED;
  const errorCode = isBlocked ? 'DOMAIN_BLOCKED' : 'DOMAIN_PENDING_REVIEW';

  let errorMessage = '';
  if (domain.isBlocked) {
    errorMessage = `The domain "${domainName}" is blocked. Please use content from trusted sources.`;
  } else if (domain.status === 'DENIED') {
    errorMessage = `The domain "${domainName}" has been reviewed and denied. Please use content from trusted sources.`;
  } else {
    errorMessage = `The domain "${domainName}" has been submitted for admin review. You'll be able to add content from this domain once it's approved.`;
  }

  return {
    error: errorMessage,
    status: statusCode,
    timestamp: new Date().toISOString(),
    code: errorCode,
    messageType: isBlocked ? 'error' : 'warning',
    details: {
      domain: domainName,
      reason: domain.status.toLowerCase(),
      domainId: domain.id
    }
  };
}

/**
 * Database client interface for domain operations
 */
interface DomainDbClient {
  domain: {
    findFirst: (args: unknown) => Promise<{ id: string; status: string; isBlocked: boolean } | null>;
    create: (args: unknown) => Promise<{ id: string; status: string; isBlocked: boolean }>;
  };
}

/**
 * Handles domain lookup and creation
 * Returns the domain ID or an error response
 */
export async function handleDomainLookup(
  domainName: string | undefined,
  isISBN: boolean,
  db: DomainDbClient
): Promise<{ domainId: string | null; error: ApiResponseError | null }> {
  if (!domainName) {
    return { domainId: null, error: null };
  }

  const normalizedDomainName = domainName.toLowerCase().replace(/^www\./, '');

  const domain = await db.domain.findFirst({
    where: {
      OR: [
        { name: normalizedDomainName },
        { aliases: { some: { alias: normalizedDomainName } } }
      ]
    }
  });

  // Domain doesn't exist - handle creation
  if (!domain) {
    if (isISBN) {
      // ISBN content: auto-create and auto-approve domains
      const newDomain = await db.domain.create({
        data: {
          name: normalizedDomainName,
          type: 'BOOK_SELLER',
          status: 'APPROVED',
          isBlocked: false,
        }
      });
      return { domainId: newDomain.id, error: null };
    } else {
      // URL content: domain must be pre-registered
      const errorResponse: ApiResponseError = {
        error: `Domain '${normalizedDomainName}' is not registered in the system. Please contact an administrator to add this domain.`,
        status: 422,
        timestamp: new Date().toISOString(),
        code: 'DOMAIN_NOT_REGISTERED',
        details: { domain: normalizedDomainName }
      };
      return { domainId: null, error: errorResponse };
    }
  }

  // Domain exists - check approval status for URL content
  if (!isISBN && domain.status !== 'APPROVED') {
    const errorResponse = createDomainStatusError(domain, normalizedDomainName);
    return { domainId: null, error: errorResponse };
  }

  return { domainId: domain.id, error: null };
}

/**
 * Database client interface for author operations
 */
interface AuthorDbClient {
  author: {
    findFirst: (args: unknown) => Promise<{ id: string } | null>;
    create: (args: unknown) => Promise<{ id: string }>;
  };
}

/**
 * Handles author lookup and creation
 * Returns the author ID or null if no author provided
 */
export async function handleAuthorLookup(
  authors: string[] | undefined,
  db: AuthorDbClient
): Promise<string | null> {
  const hasNoAuthors = !authors || !Array.isArray(authors);
  const hasEmptyAuthors = authors && authors.length === 0;
  if (hasNoAuthors || hasEmptyAuthors) {
    return null;
  }

  const authorName = authors[0];
  if (!authorName || typeof authorName !== 'string') {
    return null;
  }

  let author = await db.author.findFirst({ where: { name: authorName } });
  author ??= await db.author.create({ data: { name: authorName } });

  return author.id;
}

/**
 * Database client interface for post operations
 */
interface PostDbClient {
  post: {
    findFirst: (args: unknown) => Promise<{ id: string } | null>;
  };
}

/**
 * Checks for duplicate posts before creating content
 * Returns the existing post if found, null otherwise
 */
export async function checkDuplicatePost(
  userId: string,
  contentId: string,
  actionType: string,
  db: PostDbClient
): Promise<{ id: string } | null> {
  return db.post.findFirst({
    where: {
      userId,
      contentId,
      actionType: actionType.toUpperCase()
    }
  });
}

/**
 * Creates a duplicate post error response
 */
export function createDuplicatePostError(
  existingPostId: string,
  actionType: string
): ApiResponseError {
  return {
    error: `You already have a ${actionType.toLowerCase()} post for this content`,
    code: 'DUPLICATE_POST',
    status: 409,
    timestamp: new Date().toISOString(),
    details: { existingPostId }
  };
}

/**
 * Builds the content data object for creation
 */
export function buildContentData(
  contentFields: {
    title: string;
    description?: string;
    type: string;
    url?: string;
    pages?: number;
    publishedDate?: string;
    readingTime?: number | null;
  },
  domainId: string | null,
  authorId: string | null,
  userId: string
): {
  title: string;
  description?: string;
  type: ContentType;
  url?: string;
  pages?: number;
  publishedDate?: string;
  readingTime: number | null;
  domainId: string | null;
  authorId: string | null;
  firstCatalogedBy: string;
} {
  return {
    title: contentFields.title,
    description: contentFields.description,
    type: contentFields.type.toUpperCase() as ContentType,
    url: contentFields.url,
    pages: contentFields.pages,
    publishedDate: contentFields.publishedDate,
    readingTime: contentFields.readingTime ?? null,
    domainId,
    authorId,
    firstCatalogedBy: userId
  };
}

/**
 * Builds the where clause for content filtering
 */
export function buildContentWhereClause(
  type: string | null
): Prisma.ContentWhereInput {
  const baseWhere: Prisma.ContentWhereInput = {
    deletedAt: null // Exclude soft-deleted content
  };

  if (!type) {
    return baseWhere;
  }

  return {
    ...baseWhere,
    type: type.toUpperCase() as ContentType
  };
}
