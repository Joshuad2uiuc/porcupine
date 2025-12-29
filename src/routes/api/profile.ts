import { json } from '@solidjs/router';
import { z } from 'zod';

import { db } from '~/lib/db';
import type { AuthenticatedRouteHandler, ApiResponseError } from '~/shared/types/api';
import { updateUserSchema } from '~/shared/validation/schemas';

// Create a proper UserProfile schema using generated Prisma types
const UserProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  handle: z.string(),
  displayName: z.string(),
  createdAt: z.date(),
  joinDate: z.string(),
  followers: z.number(),
  following: z.number(),
  posts: z.number(),
  isOwnProfile: z.boolean(),
  type: z.string().optional()
});

type UserProfile = z.infer<typeof UserProfileSchema>

interface UpdateProfileResponse {
  profile: UserProfile
}

export const GET: AuthenticatedRouteHandler = async(event) => {
  // ✅ With AuthenticatedRouteHandler, user is guaranteed to exist
  const user = event.locals.user;

  // Get user with follower/following counts
  const userWithCounts = await db.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      createdAt: true
    }
  });

  if (!userWithCounts) {
    return json({
      error: 'User not found',
      status: 404,
      timestamp: new Date().toISOString()
    } satisfies ApiResponseError, { status: 404 });
  }

  // Get follower/following/post counts manually (User model no longer has _count select)
  const [followersCount, followingCount, postsCount] = await Promise.all([
    db.follow.count({ where: { followingId: user.id } }),
    db.follow.count({ where: { followerId: user.id } }),
    db.post.count({ where: { userId: user.id } })
  ]);

  // Return the user's profile with real counts
  const profile: UserProfile = {
    id: userWithCounts.id,
    email: userWithCounts.email,
    name: userWithCounts.name,
    handle: userWithCounts.handle,
    displayName: userWithCounts.name,
    createdAt: userWithCounts.createdAt,
    joinDate: userWithCounts.createdAt.toISOString(),
    followers: followersCount,
    following: followingCount,
    posts: postsCount,
    isOwnProfile: true
  };

  // Validate response data before returning
  const validationResult = UserProfileSchema.safeParse(profile);
  if (!validationResult.success) {
    return json({
      error: 'Internal server error: Response validation failed',
      status: 500,
      timestamp: new Date().toISOString()
    } satisfies ApiResponseError, { status: 500 });
  }
  return json(validationResult.data);
};

export const PUT: AuthenticatedRouteHandler = async(event) => {
  // ✅ User is guaranteed to exist with AuthenticatedRouteHandler
  const user = event.locals.user;

  const rawBody = await event.request.json();

  // Validate input using Zod schema
  const bodyResult = updateUserSchema.safeParse(rawBody);
  if (!bodyResult.success) {
    return json({
      error: 'Invalid input data',
      details: { validationErrors: bodyResult.error.errors.map(err => ({ field: err.path.join('.'), message: err.message })) },
      status: 400,
      timestamp: new Date().toISOString()
    } satisfies ApiResponseError, { status: 400 });
  }

  const { name, email, handle } = bodyResult.data;

  // Check if handle is already taken by another user
  if (handle !== user.handle) {
    const existingUserWithHandle = await db.user.findUnique({
      where: { handle },
      select: { id: true }
    });

    if (existingUserWithHandle && existingUserWithHandle.id !== user.id) {
      return json({
        error: 'Handle is already taken',
        status: 400,
        timestamp: new Date().toISOString()
      } satisfies ApiResponseError, { status: 400 });
    }
  }

  // Check if email is already taken by another user
  if (email !== user.email) {
    const existingUserWithEmail = await db.user.findUnique({
      where: { email },
      select: { id: true }
    });

    if (existingUserWithEmail && existingUserWithEmail.id !== user.id) {
      return json({
        error: 'Email is already taken',
        status: 400,
        timestamp: new Date().toISOString()
      } satisfies ApiResponseError, { status: 400 });
    }
  }

  // Update the user
  const updatedUser = await db.user.update({
    where: { id: user.id },
    data: {
      name,
      email,
      handle
    },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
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

  // Return the updated profile
  const profile: UserProfile = {
    id: updatedUser.id,
    email: updatedUser.email,
    name: updatedUser.name,
    handle: updatedUser.handle,
    displayName: updatedUser.name,
    createdAt: updatedUser.createdAt,
    joinDate: updatedUser.createdAt.toISOString(),
    followers: updatedUser._count.followers,
    following: updatedUser._count.following,
    posts: updatedUser._count.posts,
    isOwnProfile: true
  };

  // Validate response data before returning
  const validationResult = UserProfileSchema.safeParse(profile);
  if (!validationResult.success) {
    return json({
      error: 'Internal server error: Response validation failed',
      status: 500,
      timestamp: new Date().toISOString()
    } satisfies ApiResponseError, { status: 500 });
  }
  const response: UpdateProfileResponse = { profile: validationResult.data };
  return json(response);
};
