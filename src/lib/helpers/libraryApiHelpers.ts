/**
 * Library API Helper Functions
 *
 * This module contains helper functions for the library API route
 * to reduce complexity and improve maintainability.
 */

import type { Prisma, ContentType, ReadingStatus } from '@prisma/client';

/**
 * Builds the content where clause for library filtering
 */
export function buildLibraryContentWhereClause(
  typeFilter: string | undefined,
  search: string | undefined,
  authorFilter: string | undefined,
  publishedYear: string | number | undefined
): Prisma.ContentWhereInput {
  const contentWhere: Prisma.ContentWhereInput = {};

  if (typeFilter) {
    contentWhere.type = typeFilter.toUpperCase() as ContentType;
  }

  if (search) {
    contentWhere.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
  }

  if (authorFilter) {
    contentWhere.author = {
      name: { contains: authorFilter, mode: 'insensitive' }
    };
  }

  if (publishedYear) {
    const year = typeof publishedYear === 'string' ? Number.parseInt(publishedYear, 10) : publishedYear;
    contentWhere.publishedDate = {
      gte: new Date(`${year}-01-01`),
      lt: new Date(`${year}-12-31T23:59:59.999Z`)
    };
  }

  return contentWhere;
}

/**
 * Builds the library item where clause including content and status filters
 */
export function buildLibraryItemWhereClause(
  userId: string,
  statusFilter: string | undefined,
  contentWhere: Prisma.ContentWhereInput
): Prisma.LibraryItemWhereInput {
  const libraryItemWhere: Prisma.LibraryItemWhereInput = {
    ...(Object.keys(contentWhere).length > 0 ? { content: contentWhere } : {})
  };

  // If filtering by reading status, we need to join with UserContentStatus
  if (statusFilter) {
    const contentWhereWithStatus: Prisma.ContentWhereInput = {
      ...contentWhere,
      userStatuses: {
        some: {
          userId: userId,
          status: statusFilter.toUpperCase() as ReadingStatus
        }
      }
    };
    libraryItemWhere.content = contentWhereWithStatus;
  }

  return libraryItemWhere;
}

/**
 * Builds the order by clause for library items
 */
export function buildLibraryOrderBy(
  sortBy: string | undefined,
  sortOrder: 'asc' | 'desc'
): Prisma.LibraryItemOrderByWithRelationInput {
  switch (sortBy) {
    case 'title':
      return { content: { title: sortOrder } };
    case 'author':
      return { content: { author: { name: sortOrder } } };
    case 'publishedDate':
      return { content: { publishedDate: sortOrder } };
    case 'addedAt':
    default:
      return { addedAt: sortOrder };
  }
}

/**
 * Calculates pagination metadata
 */
export function calculatePagination(
  page: number,
  limit: number,
  totalCount: number
): {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
} {
  const offset = (page - 1) * limit;
  const hasNextPage = offset + limit < totalCount;
  const hasPreviousPage = page > 1;

  return { hasNextPage, hasPreviousPage };
}

/**
 * Library item with full content relations
 */
interface LibraryItemWithContent {
  id: string;
  userId: string;
  contentId: string;
  addedAt: Date;
  content: {
    id: string;
    title: string;
    description: string | null;
    type: string;
    url: string | null;
    coverImage: string | null;
    createdAt: Date;
    updatedAt: Date;
    author: { id: string; name: string } | null;
    domain: { id: string; name: string } | null;
    firstCatalogUser: { id: string; name: string; handle: string } | null;
    userStatuses: Array<{
      id: string;
      status: string;
      progress: number | null;
      startedAt: Date | null;
      completedAt: Date | null;
    }>;
  };
}

/**
 * Transforms library items to API response format
 */
export function transformLibraryItemsToResponse(
  items: LibraryItemWithContent[]
) {
  return items.map(item => ({
    id: item.id,
    userId: item.userId,
    contentId: item.contentId,
    addedAt: item.addedAt.toISOString(),
    content: {
      id: item.content.id,
      title: item.content.title,
      description: item.content.description,
      type: item.content.type,
      url: item.content.url,
      coverImage: item.content.coverImage,
      createdAt: item.content.createdAt.toISOString(),
      updatedAt: item.content.updatedAt.toISOString(),
      author: item.content.author ? {
        id: item.content.author.id,
        name: item.content.author.name
      } : null,
      domain: item.content.domain ? {
        id: item.content.domain.id,
        name: item.content.domain.name
      } : null,
      firstCatalogUser: item.content.firstCatalogUser ? {
        id: item.content.firstCatalogUser.id,
        name: item.content.firstCatalogUser.name,
        handle: item.content.firstCatalogUser.handle
      } : null,
      userStatuses: item.content.userStatuses.map(status => ({
        id: status.id,
        status: status.status,
        progress: status.progress,
        startedAt: status.startedAt,
        completedAt: status.completedAt
      }))
    }
  }));
}
