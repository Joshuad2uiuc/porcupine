import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import {
  buildLibraryContentWhereClause,
  buildLibraryItemWhereClause,
  buildLibraryOrderBy,
  calculatePagination,
  transformLibraryItemsToResponse
} from '~/lib/helpers/libraryApiHelpers';
import { validateSearchParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { libraryQuerySchema } from '~/shared/validation/schemas';

export const GET = async(event: APIEvent): Promise<Response> => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate and parse query parameters with Zod schema
  const queryResult = validateSearchParams(event.request, libraryQuerySchema);
  if (!queryResult.success) {
    return createValidationErrorResponse(queryResult.error);
  }
  const queryParams = queryResult.data;
  const {
    status: statusFilter,
    type: typeFilter,
    author: authorFilter,
    search,
    publishedYear,
    sortBy,
    sortOrder,
    page,
    limit
  } = queryParams;

  const offset = (page - 1) * limit;

  // Build where clause for content filtering
  const contentWhere = buildLibraryContentWhereClause(
    typeFilter,
    search,
    authorFilter,
    publishedYear
  );

  // Build where clause for library items
  const libraryItemWhere = buildLibraryItemWhereClause(
    user.id,
    statusFilter,
    contentWhere
  );

  // Build orderBy clause
  const orderBy = buildLibraryOrderBy(sortBy, sortOrder);

  const libraryItems = await db.libraryItem.findMany({
    where: {
      userId: user.id,
      ...libraryItemWhere
    },
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          firstCatalogUser: true,
          userStatuses: {
            where: { userId: user.id }
          }
        }
      }
    },
    orderBy,
    skip: offset,
    take: limit
  });

  // Get total count for pagination (separate query for performance)
  const totalCount = await db.libraryItem.count({
    where: {
      userId: user.id,
      ...libraryItemWhere
    }
  });

  const { hasNextPage, hasPreviousPage } = calculatePagination(page, limit, totalCount);

  const transformedItems = transformLibraryItemsToResponse(libraryItems as never);

  const response = {
    id: null, // Library model no longer exists
    userId: user.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: transformedItems,
    pagination: {
      page,
      limit,
      total: totalCount,
      hasNextPage,
      hasPreviousPage,
      totalPages: Math.ceil(totalCount / limit)
    }
  };

  return json(response);
};