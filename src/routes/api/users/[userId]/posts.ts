import { json } from '@solidjs/router';
import { z } from 'zod';

import { db } from '~/lib/db';
import { PROFILE_STATUS_LIMIT } from '~/shared/constants/validation';
import type { ApiResponseError, ApiResponseSuccess, UserRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { ActionTypeSchema } from '~/shared/validation/generated/inputTypeSchemas/ActionTypeSchema';
import { ContentTypeSchema } from '~/shared/validation/generated/inputTypeSchemas/ContentTypeSchema';
import { ContentSchema } from '~/shared/validation/generated/modelSchema/ContentSchema';

// Define proper response schema for user posts with relations
// Custom user schema that excludes passwordHash (matching the select query)
const UserPostUserSchema = z.object({
  id: z.string().cuid(),
  email: z.string().email(),
  name: z.string(),
  handle: z.string(),
  role: z.enum(['USER', 'MAINTAINER', 'ADMIN']),
  createdAt: z.coerce.date(),
  deletedAt: z.coerce.date().nullable(),
  failedLoginAttempts: z.number().int(),
  lastFailedLoginAt: z.coerce.date().nullable(),
  lockedUntil: z.coerce.date().nullable(),
});

const UserPostWithRelationsSchema = z.object({
  id: z.number().int(),
  userId: z.string().cuid(),
  contentId: z.string().cuid(),
  actionType: ActionTypeSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  content: ContentSchema.extend({
    type: ContentTypeSchema,
    author: z.object({
      id: z.string().cuid(),
      name: z.string(),
      createdAt: z.coerce.date(),
      updatedAt: z.coerce.date(),
    }).nullable().optional(),
    domain: z.object({
      id: z.string().cuid(),
      name: z.string(),
      type: z.string(),
      status: z.string(),
      isBlocked: z.boolean(),
      createdAt: z.coerce.date(),
      updatedAt: z.coerce.date(),
    }).nullable().optional(),
    firstCatalogUser: z.object({
      id: z.string().cuid(),
      name: z.string(),
      handle: z.string(),
      email: z.string(),
      role: z.string(),
      createdAt: z.coerce.date(),
    }).nullable().optional(),
  }),
  user: UserPostUserSchema,
});

type UserPostWithRelations = z.infer<typeof UserPostWithRelationsSchema>

// Validation schema for route parameters
const UserRouteParamsSchema = z.object({
  userId: z.string().cuid('Invalid user ID format')
});

export const GET: AuthenticatedRouteHandlerWithParams<UserRouteParams> = async(event) => {
  // Validate route parameters
  const paramsResult = UserRouteParamsSchema.safeParse(event.params);
  if (!paramsResult.success) {
    return json({
      error: 'Invalid user ID format',
      status: 400,
      timestamp: new Date().toISOString(),
      details: paramsResult.error.flatten()
    } as ApiResponseError, { status: 400 });
  }

  const { userId } = paramsResult.data;

  // Check if target user exists
  const targetUser = await db.user.findUnique({
    where: { id: userId }
  });

  if (!targetUser) {
    return json({
      error: 'User not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Get user's posts with content and user data
  const posts = await db.post.findMany({
    where: {
      userId,
      content: {
        deletedAt: null // Exclude soft-deleted content
      }
    },
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          firstCatalogUser: {
            select: {
              id: true,
              name: true,
              handle: true,
              email: true,
              role: true,
              createdAt: true
              // Explicitly omit passwordHash
            }
          }
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
          role: true,
          createdAt: true,
          deletedAt: true,
          failedLoginAttempts: true,
          lastFailedLoginAt: true,
          lockedUntil: true
          // Explicitly omit passwordHash
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: PROFILE_STATUS_LIMIT // Limit to recent posts
  });

  // Transform posts to match expected frontend format
  const transformedPosts: UserPostWithRelations[] = posts.map(post => ({
    ...post,
    content: {
      ...post.content,
      type: post.content.type, // Keep original enum value
    }
  }));

  // Validate the transformed data
  const validatedPosts: UserPostWithRelations[] = [];
  for (const post of transformedPosts) {
    const result = UserPostWithRelationsSchema.safeParse(post);
    if (!result.success) {
      return json({
        error: 'Internal server error: Response validation failed',
        status: 500,
        timestamp: new Date().toISOString()
      } as ApiResponseError, { status: 500 });
    }
    validatedPosts.push(result.data);
  }

  return json({
    data: validatedPosts,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<UserPostWithRelations[]>);
};
