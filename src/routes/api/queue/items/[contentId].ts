import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';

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

  // If queue ID is provided in params, validate it
  // Otherwise, use the user's single queue
  let queue;
  if (params.id) {
    queue = await db.queue.findUnique({
      where: { id: params.id },
      select: { id: true, userId: true }
    });

    if (!queue) {
      return json({ error: 'Queue not found' }, { status: 404 });
    }

    // Check if queue belongs to the authenticated user
    if (queue.userId !== user.id) {
      return json({ error: 'Forbidden' }, { status: 403 });
    }
  } else {
    queue = await db.queue.findUnique({
      where: { userId: user.id },
      select: { id: true, userId: true }
    });

    if (!queue) {
      return json({ error: 'Queue not found' }, { status: 404 });
    }
  }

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
