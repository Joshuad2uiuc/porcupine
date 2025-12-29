import type { User } from '@prisma/client';
import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError, ApiResponseSuccess } from '~/shared/types/api';

// Types for individual list item operations
interface ListItemParams {
  listId: string;
  contentId: string;
}

export async function DELETE(
  { params, locals }: {
    request: Request;
    params: ListItemParams;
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

  // Verify list exists and belongs to user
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

  // Find and delete the list item
  const listItem = await db.listItem.findUnique({
    where: {
      listId_contentId: {
        listId: params.listId,
        contentId: params.contentId
      }
    }
  });

  if (!listItem) {
    return json({
      error: 'Item not found in list',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  await db.listItem.delete({
    where: { id: listItem.id }
  });

  return json({
    success: true,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<{ success: boolean }>);
}
