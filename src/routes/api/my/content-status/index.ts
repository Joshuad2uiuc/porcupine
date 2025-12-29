import type { ReadingStatus } from '@prisma/client';
import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { AuthenticatedRouteHandler } from '~/shared/types/api';

// GET - Get all user's content statuses
export const GET: AuthenticatedRouteHandler = async(event) => {
  // Get authenticated user from middleware
  const user = event.locals.user;

  // Runtime check for user (TypeScript type doesn't enforce at runtime)
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(event.request.url);
  const status = url.searchParams.get('status');
  const limit = Number.parseInt(url.searchParams.get('limit') ?? '50');
  const offset = Number.parseInt(url.searchParams.get('offset') ?? '0');

  const where: {
    userId: string
    status?: ReadingStatus
  } = {
    userId: user.id
  };

  // Filter by status if provided
  if (status && ['NONE', 'READING', 'PAUSED', 'PARTIALLY_READ', 'COMPLETED'].includes(status)) {
    where.status = status as ReadingStatus;
  }

  const contentStatuses = await db.userContentStatus.findMany({
    where,
    include: {
      content: {
        include: {
          author: true,
          domain: true
        }
      }
    },
    orderBy: {
      updatedAt: 'desc'
    },
    take: limit,
    skip: offset
  });

  return json({
    statuses: contentStatuses,
    total: contentStatuses.length
  });
};
