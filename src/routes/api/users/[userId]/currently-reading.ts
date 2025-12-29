import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import { transformToUserContentStatusWithContent } from '~/lib/helpers/responseTransformers';
import { DEFAULT_PAGE_SIZE } from '~/shared/constants/validation';
import type { AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { currentlyReadingResponseSchema } from '~/shared/validation/schemas/content.schemas';

interface UserCurrentlyReadingParams {
  userId: string;
}

/**
 * GET /api/users/[userId]/currently-reading
 * Fetch a user's currently reading content (READING and PAUSED statuses)
 */
export const GET: AuthenticatedRouteHandlerWithParams<UserCurrentlyReadingParams> = async(event) => {
  const { userId } = event.params;

  if (!userId) {
    return json({ error: 'User ID is required' }, { status: 400 });
  }

  // Verify user exists
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true }
  });

  if (!user) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  // Fetch currently reading items (READING and PAUSED statuses)
  // Return complete content data (same shape as /api/my/content-status)
  const currentlyReading = await db.userContentStatus.findMany({
    where: {
      userId,
      status: {
        in: ['READING', 'PAUSED']
      }
    },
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
    take: DEFAULT_PAGE_SIZE
  });

  // Transform Prisma data to API response format
  // This converts IDs to strings and dates to ISO strings
  const transformedStatuses = currentlyReading.map(transformToUserContentStatusWithContent);

  // Build and validate response before returning
  const responseData = {
    statuses: transformedStatuses,
    total: transformedStatuses.length
  };

  // Validate response structure (ensures API contract compliance)
  const validationResult = currentlyReadingResponseSchema.safeParse(responseData);
  if (!validationResult.success) {
    return json({ error: 'Internal server error: Response validation failed' }, { status: 500 });
  }

  return json(validationResult.data);
};
