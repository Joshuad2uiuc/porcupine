import { json } from '@solidjs/router';

import { notFound } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { LibraryItemsRouteParams } from '~/shared/types/api';
import { validateRequestBody, validateParams, createValidationErrorResponse } from '~/shared/validation/helpers';
import { updateLibraryItemSchema, libraryContentIdParamSchema } from '~/shared/validation/schemas';

interface UpdateReadingStatusResponse {
  success: boolean
  readingStatus: string
  updatedItem?: unknown
}

interface DeleteItemResponse {
  success: boolean
}

export async function PATCH(event: { params: LibraryItemsRouteParams; request: Request }): Promise<Response> {
  const { params } = event;

  // Validate params
  const paramsResult = validateParams(params as Record<string, string>, libraryContentIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { contentId } = paramsResult.data;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, updateLibraryItemSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { status: readingStatus } = bodyResult.data;

  // Find or create UserContentStatus (reading status is separate from library)
  let contentStatus = await db.userContentStatus.findUnique({
    where: {
      userId_contentId: {
        userId: user.id,
        contentId
      }
    }
  });

  const newStatus = readingStatus;

  if (!contentStatus) {
    // Create a new reading status
    contentStatus = await db.userContentStatus.create({
      data: {
        userId: user.id,
        contentId,
        status: newStatus
      }
    });
  } else {
    // Update the existing reading status
    // contentStatus is guaranteed to be non-null here due to the if condition above
    const existingContentStatus = contentStatus;
    contentStatus = await db.userContentStatus.update({
      where: { id: existingContentStatus.id },
      data: {
        status: newStatus
      }
    });
  }

  const response: UpdateReadingStatusResponse = {
    success: true,
    readingStatus: readingStatus,
    updatedItem: contentStatus
  };

  return json(response);
}

export async function DELETE(event: { params: LibraryItemsRouteParams; request: Request }): Promise<Response> {
  const { params } = event;

  // Validate params
  const paramsResult = validateParams(params as Record<string, string>, libraryContentIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { contentId } = paramsResult.data;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Find and delete the library item
  const libraryItem = await db.libraryItem.findFirst({
    where: {
      userId: user.id,
      contentId
    }
  });

  if (!libraryItem) {
    return notFound('Item not found in library');
  }

  await db.libraryItem.delete({
    where: { id: libraryItem.id }
  });

  const response: DeleteItemResponse = { success: true };
  return json(response);
}
