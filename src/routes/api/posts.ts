import type { ActionType } from '@prisma/client';
import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import {
  checkDuplicatePost,
  verifyContentExists,
  createPost,
  type PostCreateResult
} from '~/lib/services/postService';
import type { ApiResponseError, AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { createPostSchema } from '~/shared/validation/schemas';

export const POST: AuthenticatedRouteHandler = async(event) => {
  // ✅ User is guaranteed to exist with AuthenticatedRouteHandler
  const user = event.locals.user;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, createPostSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const contentId = validationResult.data.contentId;
  const actionType = validationResult.data.actionType as ActionType;

  // Verify content exists
  const contentExists = await verifyContentExists(db, contentId);
  if (!contentExists) {
    const errorResponse: ApiResponseError = {
      error: 'Content not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 404 });
  }

  // Check for duplicate post
  const existingPost = await checkDuplicatePost(db, user.id, contentId, actionType);
  if (existingPost) {
    const errorResponse: ApiResponseError = {
      error: `You already have a ${actionType.toLowerCase()} post for this content`,
      code: 'DUPLICATE_POST',
      status: 409,
      timestamp: new Date().toISOString(),
      details: { existingPostId: existingPost.id }
    };
    return json(errorResponse, { status: 409 });
  }

  // Create post with status synchronization
  const result: PostCreateResult = await createPost(db, {
    userId: user.id,
    contentId,
    actionType
  });

  return json({
    post: result.post,
    statusSync: result.syncResult
  });
};
