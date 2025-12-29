/**
 * Content API - List and Create
 *
 * GET: List content with optional type filtering
 * POST: Create content with associated post and status sync
 */

import type { ContentType, ActionType } from '@prisma/client';
import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import { buildContentWhereClause } from '~/lib/helpers/contentApiHelpers';
import { createContentWithPost } from '~/lib/services/contentCreation';
import type { ContentCreationResult } from '~/lib/services/contentCreation';
import { DEFAULT_PAGE_SIZE, DEFAULT_OFFSET } from '~/shared/constants/validation';
import type {
  AuthenticatedRouteHandler,
  ContentCreateRouteRequest,
  ContentCreateRouteResponse
} from '~/shared/types/api';

// ============================================================================
// CONSTANTS
// ============================================================================

const HTTP_STATUS = {
  BAD_REQUEST: 400,
  CONFLICT: 409
} as const;

// ============================================================================
// GET - List Content
// ============================================================================

export const GET: AuthenticatedRouteHandler = async(event) => {
  const url = new URL(event.request.url);
  const type = url.searchParams.get('type');
  const limitParam = url.searchParams.get('limit');
  const offsetParam = url.searchParams.get('offset');
  const limit = limitParam ? Number.parseInt(limitParam, 10) : DEFAULT_PAGE_SIZE;
  const offset = offsetParam ? Number.parseInt(offsetParam, 10) : DEFAULT_OFFSET;

  const where = buildContentWhereClause(type);

  const content = await db.content.findMany({
    where,
    include: {
      author: true,
      domain: true,
      firstCatalogUser: true
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset
  });

  // Transform content to response format with uppercase types (matching test expectations)
  const transformedContent = content.map(item => ({
    id: item.id,
    title: item.title,
    ...(item.description && { description: item.description }),
    type: item.type, // Keep uppercase to match test expectations
    ...(item.url && { url: item.url }),
    ...(item.author && {
      author: { name: item.author.name, id: item.author.id }
    }),
    ...(item.domain && {
      domain: item.domain.name
    }),
    ...(item.firstCatalogUser && {
      firstCatalogUser: {
        name: item.firstCatalogUser.name,
        handle: item.firstCatalogUser.handle
      }
    }),
    createdAt: item.createdAt.toISOString(),
    ...(item.publishedDate && { publishedDate: item.publishedDate.toISOString() }),
    ...(item.readingTime && { readingTime: item.readingTime }),
    ...(item.pages && { pages: item.pages }),
    ...(item.coverImage && { coverImage: item.coverImage })
  }));

  return json(transformedContent);
};

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Build the response data from content creation result
 */
function buildResponseData(result: ContentCreationResult): ContentCreateRouteResponse {
  const postData = result.post ? {
    id: String(result.post.id),
    userId: result.post.userId,
    contentId: result.post.contentId,
    actionType: result.post.actionType,
    createdAt: result.post.createdAt.toISOString()
  } : null as never;

  const shouldSync = result.statusSync?.shouldSync ?? false;
  const syncAction = shouldSync ? 'synced' : 'skipped';

  return {
    content: {
      id: result.content.id,
      title: result.content.title,
      ...(result.content.description && { description: result.content.description }),
      type: result.content.type.toLowerCase(),
      ...(result.content.url && { url: result.content.url }),
      createdAt: result.content.createdAt.toISOString(),
      updatedAt: result.content.createdAt.toISOString(),
      ...(result.content.domainId && { domainId: result.content.domainId }),
      ...(result.content.authorId && { authorId: result.content.authorId })
    },
    post: postData,
    statusSync: {
      action: syncAction
    }
  };
}

// ============================================================================
// POST - Create Content with Post
// ============================================================================

export const POST: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;
  const contentData = await event.request.json() as ContentCreateRouteRequest;

  // Validate required fields
  if (!contentData.title || contentData.title.trim() === '') {
    return json({ error: 'Title is required' }, { status: HTTP_STATUS.BAD_REQUEST });
  }

  // Determine action type and content type
  // Note: Using defaults for backwards compatibility with unvalidated requests
  const actionTypeStr = contentData.actionType?.toUpperCase();
  const actionType = (actionTypeStr || 'READ') as ActionType; // eslint-disable-line @typescript-eslint/prefer-nullish-coalescing
  const rawType = contentData.type;
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  const contentType = (rawType || 'ARTICLE').toUpperCase() as ContentType;

  // Use the unified content creation service
  const result = await createContentWithPost(
    db,
    {
      title: contentData.title,
      type: contentType,
      description: contentData.description,
      url: contentData.url,
      coverImage: contentData.coverImage,
      publishedDate: contentData.publishedDate,
      readingTime: contentData.readingTime,
      pages: contentData.pages,
      authors: contentData.authors,
      domainName: contentData.domainName
    },
    user.id,
    {
      actionType,
      isISBN: contentData.isISBN
    }
  );

  // Handle errors from the service
  if ('error' in result) {
    return json(result, { status: result.status });
  }

  // Check if post already existed (duplicate)
  const isDuplicate = result.post && !result.isNew && result.statusSync?.shouldSync === false;
  if (isDuplicate) {
    return json({ error: 'Duplicate post' }, { status: HTTP_STATUS.CONFLICT });
  }

  // Build and return response
  const responseData = buildResponseData(result);
  return json(responseData);
};
