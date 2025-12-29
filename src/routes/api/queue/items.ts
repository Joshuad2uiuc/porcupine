import type { User } from '@prisma/client';
import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { resolveQueueForUser, getNextQueuePosition } from '~/lib/queueHelpers';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { addToQueueSchema, removeFromQueueSchema, moveQueueItemSchema } from '~/shared/validation/schemas';

interface QueueItemResponse {
  id: string
  queueId: string
  contentId: string
  position: string
  addedAt: string
}

interface SuccessResponse {
  success: boolean
}

export async function POST(
  event: {
    params?: { id?: string };
    request: Request;
    locals?: { user?: User };
  }
): Promise<Response> {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, addToQueueSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { contentId, position } = validationResult.data;

  // Resolve queue by ID or user's default queue
  const queueResult = await resolveQueueForUser(db, event.params?.id, user.id);
  if (!queueResult.success) {
    return queueResult.response;
  }
  const { queue } = queueResult;

  // Check if item already exists in queue
  const existingItem = await db.queueItem.findUnique({
    where: {
      queueId_contentId: {
        queueId: queue.id,
        contentId
      }
    }
  });

  if (existingItem) {
    return json({ error: 'Item already in queue' }, { status: 409 });
  }

  // Get current max position or use provided position
  const newPosition = position ?? await getNextQueuePosition(db, queue.id);

  const queueItem = await db.queueItem.create({
    data: {
      queueId: queue.id,
      contentId,
      position: newPosition
    }
  });

  return json(queueItem as unknown as QueueItemResponse);
}

export async function PATCH(
  event: {
    params?: { id?: string };
    request: Request;
    locals?: { user?: User };
  }
): Promise<Response> {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(
    event.request,
    moveQueueItemSchema
  );
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { contentId, direction } = validationResult.data;

  // Resolve queue by ID or user's default queue
  const queueResult = await resolveQueueForUser(db, event.params?.id, user.id);
  if (!queueResult.success) {
    return queueResult.response;
  }
  const { queue } = queueResult;

  // Get current item
  const currentItem = await db.queueItem.findUnique({
    where: {
      queueId_contentId: {
        queueId: queue.id,
        contentId
      }
    }
  });

  if (!currentItem) {
    return json({ error: 'Item not found' }, { status: 404 });
  }

  // Get adjacent item to swap with
  // For 'up': find item with position less than current (closer to start)
  // For 'down': find item with position greater than current (closer to end)
  const adjacentItem = await db.queueItem.findFirst({
    where: {
      queueId: queue.id,
      position: direction === 'up' ?
        { lt: currentItem.position } :
        { gt: currentItem.position }
    },
    orderBy: {
      position: direction === 'up' ? 'desc' : 'asc'
    }
  });

  if (!adjacentItem) {
    return json({ error: 'Cannot move item in that direction' }, { status: 400 });
  }

  // Swap position values
  const currentPosition = currentItem.position;
  const adjacentPosition = adjacentItem.position;

  await db.$transaction([
    db.queueItem.update({
      where: { id: currentItem.id },
      data: { position: adjacentPosition }
    }),
    db.queueItem.update({
      where: { id: adjacentItem.id },
      data: { position: currentPosition }
    })
  ]);

  const response: SuccessResponse = { success: true };
  return json(response);
}

export async function DELETE(
  event: {
    params?: { id?: string };
    request: Request;
    locals?: { user?: User };
  }
): Promise<Response> {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(
    event.request,
    removeFromQueueSchema
  );
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { contentId } = validationResult.data;

  // Resolve queue by ID or user's default queue
  const queueResult = await resolveQueueForUser(db, event.params?.id, user.id);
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
