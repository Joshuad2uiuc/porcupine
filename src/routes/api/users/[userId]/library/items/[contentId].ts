import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { ApiResponseError, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types
interface UserLibraryItemParams {
  userId: string
  contentId: string
}

interface DeleteItemResponse {
  success: boolean
}

export const DELETE: AuthenticatedRouteHandlerWithParams<UserLibraryItemParams> = async(event) => {
  const user = event.locals.user; // ✅ Now directly typed as User

  // For now, only allow users to modify their own library
  if (user.id !== event.params.userId) {
    return json({ error: 'Forbidden' } as ApiResponseError, { status: 403 });
  }

  // Get user library
  // Find and delete the library item (Library model removed)
  const libraryItem = await db.libraryItem.findFirst({
    where: {
      userId: event.params.userId,
      contentId: event.params.contentId
    }
  });

  if (!libraryItem) {
    return json({ error: 'Item not found in library' } as ApiResponseError, { status: 404 });
  }

  await db.libraryItem.delete({
    where: { id: libraryItem.id }
  });

  return json({ success: true } as DeleteItemResponse);
};
