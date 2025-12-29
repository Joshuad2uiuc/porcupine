import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Request/Response interfaces
interface FollowUserResponse {
  success: boolean;
  message: string;
  followerCount: number;
  followingCount: number;
}

export const POST: AuthenticatedRouteHandlerWithParams<{ userId: string }> = async(event) => {
  const { userId } = event.params;

  // ✅ User is guaranteed to exist with AuthenticatedRouteHandler
  const currentUser = event.locals.user;

  if (!userId) {
    return json({ error: 'User ID is required' }, { status: 400 });
  }

  if (currentUser.id === userId) {
    return json({ error: 'Cannot follow yourself' }, { status: 400 });
  }

  // Check if target user exists
  const targetUser = await db.user.findUnique({
    where: { id: userId }
  });

  if (!targetUser) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  // Check if already following
  const existingFollow = await db.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: userId
      }
    }
  });

  if (existingFollow) {
    return json({ error: 'Already following this user' }, { status: 409 });
  }

  // Create follow relationship
  await db.follow.create({
    data: {
      followerId: currentUser.id,
      followingId: userId
    }
  });

  // Get updated counts
  const [followerCount, followingCount] = await Promise.all([
    db.follow.count({ where: { followingId: userId } }),
    db.follow.count({ where: { followerId: userId } })
  ]);

  return json({
    success: true,
    message: 'Successfully followed user',
    followerCount,
    followingCount
  } as FollowUserResponse);
};