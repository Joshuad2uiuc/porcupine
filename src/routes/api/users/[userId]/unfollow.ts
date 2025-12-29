import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Request/Response interfaces
interface UnfollowUserResponse {
  success: boolean;
  message: string;
  followerCount: number;
  followingCount: number;
}

export const POST: AuthenticatedRouteHandlerWithParams<{ userId: string }> = async(event) => {
  const { userId } = event.params;


  const currentUser = event.locals.user; // ✅ Now directly typed as User

  if (!userId) {
    return json({ error: 'User ID is required' }, { status: 400 });
  }

  if (currentUser.id === userId) {
    return json({ error: 'Cannot unfollow yourself' }, { status: 400 });
  }

  // Check if target user exists
  const targetUser = await db.user.findUnique({
    where: { id: userId }
  });

  if (!targetUser) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  // Check if following
  const existingFollow = await db.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: userId
      }
    }
  });

  if (!existingFollow) {
    return json({ error: 'Not following this user' }, { status: 400 });
  }

  // Remove follow relationship
  await db.follow.delete({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: userId
      }
    }
  });

  // Get updated counts
  const [followerCount, followingCount] = await Promise.all([
    db.follow.count({ where: { followingId: userId } }),
    db.follow.count({ where: { followerId: userId } })
  ]);

  return json({
    success: true,
    message: 'Successfully unfollowed user',
    followerCount,
    followingCount
  } as UnfollowUserResponse);
};