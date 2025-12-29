import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { UserRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { userIdParamSchema } from '~/shared/validation/schemas';

/**
 * GET /api/users/[userId]/queue
 *
 * Fetch a user's reading queue for profile display.
 * - If viewing own queue: returns full queue with isOwner: true
 * - If viewing another user's queue: returns queue with isOwner: false
 * Note: Queues are always public (no visibility setting)
 */
export const GET: AuthenticatedRouteHandlerWithParams<UserRouteParams> = async(event) => {
  const { params } = event;
  const user = event.locals.user;

  // Validate params
  const paramsResult = validateParams(params as Record<string, string>, userIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { userId } = paramsResult.data;

  const isOwnProfile = user.id === userId;

  // Fetch the user's queue
  const queue = await db.queue.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          content: {
            include: {
              author: true,
              domain: {
                select: { name: true }
              }
            }
          }
        },
        orderBy: { position: 'asc' }
      }
    }
  });

  // If no queue exists for this user
  if (!queue) {
    return json({
      id: null,
      userId,
      createdAt: new Date().toISOString(),
      items: [],
      itemCount: 0,
      isOwner: isOwnProfile
    });
  }

  // Transform items to flatten domain to name string
  const transformedItems = queue.items.map(item => ({
    ...item,
    content: {
      ...item.content,
      domain: item.content.domain?.name
    }
  }));

  // Return full queue data with transformed items
  return json({
    id: queue.id,
    userId: queue.userId,
    createdAt: queue.createdAt.toISOString(),
    items: transformedItems,
    itemCount: queue.items.length,
    isOwner: isOwnProfile
  });
};
