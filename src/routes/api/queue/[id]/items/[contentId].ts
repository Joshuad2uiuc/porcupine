import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { resolveQueueForUser } from '~/lib/queueHelpers';

interface QueueItemParams {
  id?: string
  contentId: string
}

interface SuccessResponse {
  success: boolean
}

/**
 * DELETE /api/queue/items/[contentId]
 * Remove an item from the user's queue using URL param
 */
export async function DELETE(event: { params: QueueItemParams; request: Request }): Promise<Response> {
  const { params } = event;
  const contentId = params.contentId;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Resolve queue by ID or user's default queue
  const queueResult = await resolveQueueForUser(db, params.id, user.id);
  if (!queueResult.success) {
    return queueResult.response;
  }
  const { queue } = queueResult;

  // Find the queue item
  const queueItem = await db.queueItem.findUnique({
    where: {
      queueId_contentId: {
        queueId: queue.id,
        contentId
      }
    }
  });

  if (!queueItem) {
    return json({ error: 'Item not found in queue' }, { status: 404 });
  }

  // Delete the queue item
  await db.queueItem.delete({
    where: {
      queueId_contentId: {
        queueId: queue.id,
        contentId
      }
    }
  });

  const response: SuccessResponse = { success: true };
  return json(response);
}
