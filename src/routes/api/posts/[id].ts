import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError, ApiResponseSuccess, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { postIdParamSchema } from '~/shared/validation/schemas';

interface PostDeleteResponse {
  success: boolean;
  message: string;
}

export const GET: AuthenticatedRouteHandlerWithParams<{ id: string }> = async(event) => {
  // Validate route parameters
  const paramsResult = validateParams(event.params as Record<string, string>, postIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id: postIdStr } = paramsResult.data;
  const postId = Number.parseInt(postIdStr, 10);

  // Fetch the post with all related data
  const post = await db.post.findUnique({
    where: { id: postId },
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          firstCatalogUser: true
        }
      },
      user: true
    }
  });

  if (!post) {
    return json({
      error: 'Post not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Transform post to match expected frontend format
  const transformedPost = {
    ...post,
    content: {
      ...post.content,
      type: post.content.type.toLowerCase() // Convert PrismaContentType to ContentType
    }
  };

  return json(transformedPost);
};

export const DELETE: AuthenticatedRouteHandlerWithParams<{ id: string }> = async(event) => {
  const { user: currentUser } = event.locals;

  // Validate route parameters
  const paramsResult = validateParams(event.params as Record<string, string>, postIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id: postIdStr } = paramsResult.data;
  const postId = Number.parseInt(postIdStr, 10);

  // First, fetch the post to verify ownership
  const post = await db.post.findUnique({
    where: { id: postId },
    include: {
      user: true
    }
  });

  if (!post) {
    return json({
      error: 'Post not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Check if the current user is the owner of the post
  if (post.userId !== currentUser.id) {
    return json({
      error: 'You can only delete your own posts',
      status: 403,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 403 });
  }

  // Delete the post
  await db.post.delete({
    where: { id: postId }
  });

  const response: PostDeleteResponse = {
    success: true,
    message: 'Post deleted successfully'
  };

  return json(response as unknown as ApiResponseSuccess<PostDeleteResponse>);
};
