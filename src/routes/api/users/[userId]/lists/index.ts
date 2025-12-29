import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { UserRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateRequestBody, validateParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { createListSchema, type ListResponse } from '~/shared/validation/schemas';
import { userIdParamSchema } from '~/shared/validation/schemas';

export const GET: AuthenticatedRouteHandlerWithParams<UserRouteParams> = async(event) => {
  const { params } = event;
  const user = event.locals.user;

  // Validate params
  const paramsResult = validateParams(params as Record<string, string>, userIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { userId } = paramsResult.data;

  // If viewing another user's lists, only show public lists
  // If viewing own lists, show all lists
  const isOwnProfile = user.id === userId;
  const whereClause = isOwnProfile ?
    { userId: userId } :
    { userId: userId, isPublic: true };

  // Fetch user lists from database with item count
  const lists = await db.list.findMany({
    where: whereClause,
    include: {
      _count: {
        select: {
          items: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const response: ListResponse[] = lists.map(list => ({
    id: list.id,
    userId: list.userId,
    name: list.name,
    isPublic: list.isPublic,
    createdAt: list.createdAt.toISOString(),
    itemCount: list._count.items
  }));

  return json(response);
};

export const POST: AuthenticatedRouteHandlerWithParams<UserRouteParams> = async(event) => {
  const { request, params } = event;
  const user = event.locals.user;

  // Validate params
  const paramsResult = validateParams(params as Record<string, string>, userIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { userId } = paramsResult.data;

  // For now, only allow users to modify their own lists
  if (user.id !== userId) {
    return json({
      error: 'Forbidden'
    }, { status: 403 });
  }

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(request, createListSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { name, isPublic = false } = bodyResult.data;

  // Create new list
  const list = await db.list.create({
    data: {
      userId: userId,
      name: name.trim(),
      isPublic
    }
  });

  const response: ListResponse = {
    id: list.id,
    userId: list.userId,
    name: list.name,
    isPublic: list.isPublic,
    createdAt: list.createdAt.toISOString(),
    itemCount: 0 // New list starts with 0 items
  };

  return json(response, { status: 201 });
};
