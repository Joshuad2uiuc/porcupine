import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { ApiResponseError, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types
interface UserListItemParams {
  userId: string
  listId: string
  contentId: string
}

interface DeleteItemResponse {
  success: boolean
}

export const DELETE: AuthenticatedRouteHandlerWithParams<UserListItemParams> = async(event) => {
  const { params } = event;

  const user = event.locals.user; // ✅ Now directly typed as User

  // For now, only allow users to modify their own list items
  if (user.id !== params.userId) {
    return json({ error: 'Forbidden' } as ApiResponseError, { status: 403 });
  }

  // Verify list exists and belongs to user
  const list = await db.list.findUnique({
    where: { id: params.listId }
  });

  if (!list || list.userId !== params.userId) {
    return json({ error: 'List not found' } as ApiResponseError, { status: 404 });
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
    return json({ error: 'Item not found in list' } as ApiResponseError, { status: 404 });
  }

  await db.listItem.delete({
    where: { id: listItem.id }
  });

  return json({ success: true } as DeleteItemResponse);
};