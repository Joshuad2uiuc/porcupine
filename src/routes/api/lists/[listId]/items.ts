import type { User } from '@prisma/client';
import { json } from '@solidjs/router';
import { z } from 'zod';

import { db } from '~/lib/db';
import {
  verifyListOwnership,
  verifyContentExists,
  checkItemExists,
  getNextPosition,
  transformListItemToResponse
} from '~/lib/helpers/listItemsHelpers';
import type { ApiResponseError, ApiResponseSuccess, ListItemsRouteParams } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { addToListSchema } from '~/shared/validation/schemas/list.schemas';

const reorderListItemSchema = z.object({
  contentId: z.string().cuid(),
  direction: z.enum(['up', 'down'])
});

export async function POST(
  { request, params, locals }: {
    request: Request;
    params: ListItemsRouteParams;
    locals?: { user?: User };
  }
): Promise<Response> {
  // Authentication is handled by middleware - user is available in locals
  const user = locals?.user;
  if (!user) {
    return json({
      error: 'Unauthorized',
      status: 401,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 401 });
  }

  const bodyResult = await validateRequestBody(request, addToListSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { contentId, position } = bodyResult.data;

  // Verify list exists and belongs to user
  const listError = await verifyListOwnership(params.listId, user.id, db as never);
  if (listError) {
    return json(listError, { status: listError.status });
  }

  // Verify content exists
  const contentError = await verifyContentExists(contentId, db as never);
  if (contentError) {
    return json(contentError, { status: contentError.status });
  }

  // Check if item already exists in list
  const { exists, error: existsError } = await checkItemExists(params.listId, contentId, db as never);
  if (exists && existsError) {
    return json(existsError, { status: existsError.status });
  }

  // Get next position if not provided
  const nextPosition = await getNextPosition(params.listId, position, db as never);

  // Create list item
  const listItem = await db.listItem.create({
    data: {
      listId: params.listId,
      contentId,
      position: nextPosition
    },
    include: {
      content: {
        include: {
          author: true,
          domain: true
        }
      }
    }
  });

  const response = transformListItemToResponse(listItem as never);

  return json(
    response as unknown as ApiResponseSuccess<typeof response>,
    { status: 201 }
  );
}

export async function PATCH(
  { request, params, locals }: {
    request: Request;
    params: ListItemsRouteParams;
    locals?: { user?: User };
  }
): Promise<Response> {
  // Authentication is handled by middleware - user is available in locals
  const user = locals?.user;
  if (!user) {
    return json({
      error: 'Unauthorized',
      status: 401,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 401 });
  }

  const bodyResult = await validateRequestBody(request, reorderListItemSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { contentId, direction } = bodyResult.data;

  // Verify list belongs to user
  const list = await db.list.findUnique({
    where: { id: params.listId }
  });

  if (!list || list.userId !== user.id) {
    return json({
      error: 'List not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Get current item
  const currentItem = await db.listItem.findUnique({
    where: {
      listId_contentId: {
        listId: params.listId,
        contentId
      }
    }
  });

  if (!currentItem) {
    return json({
      error: 'Item not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Get adjacent item to swap with
  // For 'up': find item with position less than current (closer to start)
  // For 'down': find item with position greater than current (closer to end)
  const adjacentItem = await db.listItem.findFirst({
    where: {
      listId: params.listId,
      position: direction === 'up' ?
        { lt: currentItem.position } :
        { gt: currentItem.position }
    },
    orderBy: {
      position: direction === 'up' ? 'desc' : 'asc'
    }
  });

  if (!adjacentItem) {
    return json({
      error: 'Cannot move item in that direction',
      status: 400,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 400 });
  }

  // Swap positions between adjacent items (simple but effective for single moves)
  const currentPosition = currentItem.position;
  const adjacentPosition = adjacentItem.position;

  await db.$transaction([
    db.listItem.update({
      where: { id: currentItem.id },
      data: { position: adjacentPosition }
    }),
    db.listItem.update({
      where: { id: adjacentItem.id },
      data: { position: currentPosition }
    })
  ]);

  return json({
    success: true,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<{ success: boolean }>);
}
