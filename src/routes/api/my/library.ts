import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';

// Response interfaces
interface LibraryStats {
  totalItems: number
  reading: number
  completed: number
  toRead: number
}

interface LibraryItem {
  id: number // Matches Prisma Int @id
  userId: string // Matches actual schema
  contentId: string
  addedAt: Date
  status?: string // Reading status from UserContentStatus (joined data, not direct field)
  content: {
    id: string
    title: string
    description?: string | null
    type: string
    url?: string | null
    createdAt: Date
    author?: { id: string; name: string } | null
    domain?: string
    userStatuses: Array<{
      id: number
      status: string
    }>
  }
}

interface MyLibraryResponse {
  items: LibraryItem[]
  stats: LibraryStats
}

export const GET: AuthenticatedRouteHandler = async(event) => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Fetch library items with content details and reading status
  const libraryItems = await db.libraryItem.findMany({
    where: { userId: user.id },
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          userStatuses: {
            where: { userId: user.id }
          }
        }
      }
    },
    orderBy: { addedAt: 'desc' }
  });

  // Calculate stats from UserContentStatus (reading status is separate from library)
  const statusCounts = await db.userContentStatus.groupBy({
    by: ['status'],
    where: { userId: user.id },
    _count: { status: true }
  });

  const stats: LibraryStats = {
    totalItems: libraryItems.length,
    reading: statusCounts.find(s => s.status === 'READING')?._count.status ?? 0,
    completed: statusCounts.find(s => s.status === 'COMPLETED')?._count.status ?? 0,
    toRead: statusCounts.find(s => s.status === 'NONE')?._count.status ?? 0
  };

  // Transform library items to include reading status from userStatuses
  const transformedLibraryItems = libraryItems.map(item => {
    // Get reading status from the nested userStatuses array
    const userStatus = item.content.userStatuses.length > 0 ? item.content.userStatuses[0] : null;

    const { author, domain, userStatuses: _userStatuses, ...contentRest } = item.content;

    return {
      ...item,
      status: userStatus ? userStatus.status : 'NONE', // Add status for backward compatibility
      content: {
        ...contentRest,
        type: item.content.type.toLowerCase(), // Convert ARTICLE -> article for frontend
        author: author ? {
          id: author.id,
          name: author.name
        } : null,
        domain: domain?.name
      }
    };
  });

  const response: MyLibraryResponse = {
    items: transformedLibraryItems as unknown as LibraryItem[],
    stats
  };

  return json(response);
};
