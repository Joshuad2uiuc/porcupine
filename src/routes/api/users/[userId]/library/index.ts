import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types
interface UserLibraryParams {
  userId: string
}

interface LibraryWithStats {
  id: string
  userId: string
  stats: {
    totalItems: number
    totalBooks: number
    reading: number
    completed: number
    partiallyRead: number
  }
}

export const GET: AuthenticatedRouteHandlerWithParams<UserLibraryParams> = async(event) => {
  // Allow viewing other users' libraries (read-only)
  // Note: User is available via event.locals.user but not needed for this read-only endpoint

  // Calculate library stats
  const libraryItemCount = await db.libraryItem.count({
    where: { userId: event.params.userId }
  });

  // Get book count specifically
  const bookCount = await db.libraryItem.count({
    where: {
      userId: event.params.userId,
      content: {
        type: 'BOOK'
      }
    }
  });

  // Get reading status stats from UserContentStatus (separate table)
  const statusCounts = await db.userContentStatus.groupBy({
    by: ['status'],
    where: { userId: event.params.userId },
    _count: { status: true }
  });

  const stats = {
    totalItems: libraryItemCount,
    totalBooks: bookCount,
    reading: statusCounts.find(s => s.status === 'READING')?._count.status ?? 0,
    completed: statusCounts.find(s => s.status === 'COMPLETED')?._count.status ?? 0,
    partiallyRead: statusCounts.find(s => s.status === 'PARTIALLY_READ')?._count.status ?? 0
  };

  const response: LibraryWithStats = {
    id: event.params.userId, // Using userId as library ID since Library model removed
    userId: event.params.userId,
    stats
  };

  return json(response);
};
