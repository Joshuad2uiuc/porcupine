/**
 * Content Creation from URL/ISBN
 *
 * Extracts metadata from a URL or ISBN and creates content.
 * Optionally creates a post with the specified action type.
 */

import type { Content, Post, ActionType } from '@prisma/client';

import { db } from '~/lib/db';
import {
  createContentWithPost,
  importFromMetadata
} from '~/lib/services/contentCreation';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import {
  extractMetadata,
  isISBN
} from '~/shared/utils/metadataExtractor';

// ============================================================================
// CONSTANTS
// ============================================================================

const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  SERVER_ERROR: 500
} as const;

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Convert null to undefined for optional fields
 */
function nullToUndefined<T>(value: T | null): T | undefined {
  if (value === null) {
    return; // Returns undefined
  }
  return value;
}

// ============================================================================
// RESPONSE HELPERS
// ============================================================================

/**
 * Build successful response
 */
function buildContentResponse(content: Content, post: Post | null): Response {
  const transformedContent = {
    id: content.id,
    title: content.title,
    ...(content.description && { description: content.description }),
    type: content.type,
    ...(content.url && { url: content.url }),
    ...(content.coverImage && { coverImage: content.coverImage }),
    ...(content.readingTime && { readingTime: content.readingTime }),
    ...(content.pages && { pages: content.pages }),
    ...(content.publishedDate && { publishedDate: content.publishedDate.toISOString() }),
    createdAt: content.createdAt.toISOString(),
    ...(content.domainId && { domainId: content.domainId }),
    ...(content.authorId && { authorId: content.authorId })
  };

  const postData = post ? {
    id: String(post.id),
    userId: post.userId,
    contentId: post.contentId,
    actionType: post.actionType,
    createdAt: post.createdAt.toISOString()
  } : null;

  return new Response(JSON.stringify({
    success: true,
    content: transformedContent,
    post: postData
  }), {
    status: HTTP_STATUS.OK,
    headers: { 'Content-Type': 'application/json' }
  });
}

/**
 * Build error response
 */
function buildErrorResponse(error: string, statusCode: number): Response {
  return new Response(JSON.stringify({ error }), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json' }
  });
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

export const POST: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;

  // Parse request body
  const body = await event.request.json();
  const { url, actionType } = body;

  // Validate required fields
  if (!url) {
    return buildErrorResponse('URL or ISBN is required', HTTP_STATUS.BAD_REQUEST);
  }

  // Check if this is an ISBN
  const urlIsISBN = isISBN(url);

  // Extract metadata from URL or ISBN
  const extractedMetadata = await extractMetadata(url);

  if (!extractedMetadata) {
    return buildErrorResponse('Failed to extract metadata from URL', HTTP_STATUS.SERVER_ERROR);
  }

  // Determine domain name - fallback to default for ISBN
  const isIsbnContent = extractedMetadata.isISBN;
  const domainName = isIsbnContent ?
    (extractedMetadata.domainName) :
    new URL(url).hostname.toLowerCase().replace(/^www\./, '');

  // Extract clean ISBN if applicable (ISBN is passed via URL, not in metadata)
  // eslint-disable-next-line no-undefined
  const cleanISBN = urlIsISBN ? url.replace(/[\s-]/g, '') : undefined;

  // Use the unified content creation service
  if (actionType && actionType !== 'catalog') {
    // Determine if this action should add to library
    // Only 'bought' action adds books to library (matching original behavior)
    const normalizedAction = actionType.toUpperCase();
    const shouldAddToLibrary = normalizedAction === 'BOUGHT';

    // Create content with post
    const result = await createContentWithPost(
      db,
      {
        title: extractedMetadata.title ?? url,
        type: extractedMetadata.contentType.toUpperCase(),
        description: nullToUndefined(extractedMetadata.description),
        url: extractedMetadata.url,
        isbn: cleanISBN,
        coverImage: nullToUndefined(extractedMetadata.coverImage),
        publishedDate: nullToUndefined(extractedMetadata.publishedDate),
        readingTime: nullToUndefined(extractedMetadata.readingTime),
        pages: nullToUndefined(extractedMetadata.pages),
        authors: extractedMetadata.author ? [extractedMetadata.author] : [],
        domainName
      },
      user.id,
      {
        actionType: normalizedAction as ActionType,
        isISBN: isIsbnContent || urlIsISBN,
        addToLibrary: shouldAddToLibrary
      }
    );

    // Handle errors from the service
    if ('error' in result) {
      return new Response(JSON.stringify(result), {
        status: result.status,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return buildContentResponse(result.content, result.post ?? null);
  }

  // Create content only (catalog action)
  const result = await importFromMetadata(
    db,
    {
      ...extractedMetadata,
      domainName,
      isbn: cleanISBN
    },
    user.id
  );

  // Handle errors from the service
  if ('error' in result) {
    return new Response(JSON.stringify(result), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return buildContentResponse(result.content, null);
};
