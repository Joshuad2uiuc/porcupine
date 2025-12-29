import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { transformQueueItems } from '~/lib/helpers/responseTransformers';
import type { RouteHandler } from '~/shared/types/api';
import type { QueueWithItemsResponse } from '~/shared/validation/schemas/api-responses.schemas';

/**
 * Standard Prisma include for queue items with content.
 * Used to ensure consistent data fetching across queue operations.
 */
const queueItemsInclude = {
  items: {
    include: {
      content: {
        include: {
          author: true,
          domain: true,
        },
      },
    },
    orderBy: { position: 'asc' as const },
  },
  user: {
    select: {
      id: true,
      handle: true,
      name: true,
    },
  },
};

export const GET: RouteHandler = async(event: { request: Request }) => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Fetch user's single queue from database
  let queue = await db.queue.findUnique({
    where: { userId: user.id },
    include: queueItemsInclude,
  });

  // If no queue exists, create one (should not happen after Phase 1)
  queue ??= await db.queue.create({
    data: {
      userId: user.id,
    },
    include: queueItemsInclude,
  });

  // Transform to canonical response format
  const response: QueueWithItemsResponse = {
    id: queue.id,
    userId: queue.userId,
    createdAt: queue.createdAt.toISOString(),
    user: {
      id: queue.user.id,
      handle: queue.user.handle,
      displayName: queue.user.name,
    },
    items: transformQueueItems(queue.items),
    itemCount: queue.items.length,
    isOwner: true,
  };

  return json(response);
};
