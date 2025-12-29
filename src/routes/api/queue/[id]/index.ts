import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';

/**
 * GET /api/queue/[id]
 * Get queue details by ID
 * Returns queue with items and item count
 */
export const GET = async(event: APIEvent): Promise<Response> => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;
  const queueId = event.params.id;

  // Fetch queue from database
  const queue = await db.queue.findUnique({
    where: { id: queueId },
    include: {
      items: {
        include: {
          content: true // Include content data for each queue item
        },
        orderBy: {
          position: 'asc'
        }
      }
    }
  });

  if (!queue) {
    return json({ error: 'Queue not found' }, { status: 404 });
  }

  // Verify user owns this queue
  if (queue.userId !== user.id) {
    return json({ error: 'Forbidden' }, { status: 403 });
  }

  // Add itemCount and isOwner to queue for UI consumption
  const queueWithItemCount = {
    ...queue,
    itemCount: queue.items.length,
    isOwner: true
  };

  return json(queueWithItemCount);
};
