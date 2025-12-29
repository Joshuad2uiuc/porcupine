import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing;
import type { ApiResponseError, ApiResponseSuccess, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
// Types for follower data (privacy-aware)
interface FollowerData {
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
  // ✅ User is guaranteed to exist with AuthenticatedRouteHandler
  const currentUser = event.locals.user;

  const { userId } = event.params;

  if (!userId) {
    return json({
      error: 'User ID is required',
      status: 400,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 400 });
  }

  // Get followers for the user
  const followers = await db.follow.findMany({
    where: {
      followingId: userId
    },
    include: {
      follower: {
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

  // Get current user's following relationships to check which users they follow
  const currentUserFollowing = await db.follow.findMany({
    where: {
      followerId: currentUser.id
    },
    select: {
      followingId: true
    }
  });

  const followingIds = new Set(currentUserFollowing.map(f => f.followingId));
  const isOwnProfile = currentUser.id === userId;

  // Transform to UserData format with privacy considerations
  const followerUsers: FollowerData[] = followers.map(follow => ({
    id: follow.follower.id,
    name: follow.follower.name,
    displayName: follow.follower.name,
    handle: follow.follower.handle,
    ...(isOwnProfile && { email: follow.follower.email }),
    joinDate: follow.follower.createdAt.toISOString(),
    followers: follow.follower._count.followers,
    following: follow.follower._count.following,
    isFollowing: followingIds.has(follow.follower.id)
  }));

  return json(followerUsers as unknown as ApiResponseSuccess<FollowerData[]>);
};
