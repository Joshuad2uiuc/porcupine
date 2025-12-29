import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseSuccess, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { userIdParamSchema } from '~/shared/validation/schemas';
// Types for following data (privacy-aware)
interface FollowingData {
  id: string;
  name?: string;
  displayName?: string;
  handle: string;
  email?: string; // Note: Only exposed for current user's own data
  joinDate?: string;
  followers: number;
  following: number;
  isFollowing: boolean;
}

export const GET: AuthenticatedRouteHandlerWithParams<{ userId: string }> = async(event) => {
  const { user: currentUser } = event.locals;

  // Validate route parameters
  const paramsResult = validateParams(event.params as Record<string, string>, userIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { userId } = paramsResult.data;

  // Get users that this user is following
  const following = await db.follow.findMany({
    where: {
      followerId: userId
    },
    include: {
      following: {
        select: {
          id: true,
          name: true,
          handle: true,
          email: true,
          createdAt: true,
          _count: {
            select: {
              followers: true,
              following: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  const isOwnProfile = currentUser.id === userId;

  // Transform to UserData format with privacy considerations
  const followingUsers: FollowingData[] = following.map(follow => ({
    id: follow.following.id,
    name: follow.following.name,
    displayName: follow.following.name,
    handle: follow.following.handle,
    ...(isOwnProfile && { email: follow.following.email }),
    joinDate: follow.following.createdAt.toISOString(),
    followers: follow.following._count.followers,
    following: follow.following._count.following,
    isFollowing: true // User is following this user (since it's their following list)
  }));

  return json(followingUsers as unknown as ApiResponseSuccess<FollowingData[]>);
};
