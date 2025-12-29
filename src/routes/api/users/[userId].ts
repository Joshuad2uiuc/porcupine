import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import type { UserProfileResponse } from '~/shared/validation/schemas/user.schemas';

export const GET: AuthenticatedRouteHandlerWithParams<{ userId: string }> = async(event) => {
  const { userId } = event.params;

  const currentUser = event.locals.user; // ✅ Now directly typed as User

  if (!userId) {
    return json({ error: 'User ID is required' }, { status: 400 });
  }

  // Get user profile with follower/following counts
  const targetUser = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      handle: true,
      email: true, // Email will be conditionally included in response
      role: true,
      createdAt: true,
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true
        }
      }
    }
  });

  if (!targetUser) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  const isOwnProfile = currentUser.id === userId;

  // Build profile object matching shared UserProfileResponse schema
  const profile: UserProfileResponse = {
    id: targetUser.id,
    name: targetUser.name,
    handle: targetUser.handle,
    role: targetUser.role,
    avatar: null, // TODO: Add avatar field to User model
    bio: null, // TODO: Add bio field to User model
    createdAt: targetUser.createdAt.toISOString(),
    followersCount: targetUser._count.followers,
    followingCount: targetUser._count.following,
    postsCount: targetUser._count.posts,
    // Only include email for own profile
    ...(isOwnProfile && { email: targetUser.email })
  };

  return json({ profile });
};