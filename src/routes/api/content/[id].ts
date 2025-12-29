import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import {
  transformContentToResponse,
  hasContentEditPermission
} from '~/lib/helpers/contentResponseHelpers';
import { buildUpdateParams } from '~/lib/helpers/contentUpdateHelpers';
import { getContentById, updateContent, deleteContent } from '~/lib/services/contentService';
import type { ApiResponseError, ContentRouteParams } from '~/shared/types/api';
import { validateParams, validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { contentIdParamSchema, updateContentSchema } from '~/shared/validation/schemas';

export async function GET(event: { params: ContentRouteParams; request: Request }): Promise<Response> {
  const { params } = event;

  // Validate params
  const paramsResult = validateParams(params as unknown as Record<string, string>, contentIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id } = paramsResult.data;

  const content = await getContentById(db, id);

  if (!content) {
    const error: ApiResponseError = {
      error: 'Content not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 404 });
  }

  const transformedContent = transformContentToResponse(content);

  return json(transformedContent);
}

export async function PUT(event: { params: ContentRouteParams; request: Request }): Promise<Response> {
  const { params } = event;

  // Validate params
  const paramsResult = validateParams(params as unknown as Record<string, string>, contentIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id } = paramsResult.data;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Check if user has permission to edit content
  if (!hasContentEditPermission(user.role)) {
    const error: ApiResponseError = {
      error: 'Forbidden: Insufficient permissions',
      status: 403,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 403 });
  }

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, updateContentSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const validatedData = validationResult.data;

  // Build update parameters from validated data
  const updateParams = buildUpdateParams(validatedData);

  const content = await updateContent(db, id, updateParams);

  if (!content) {
    const error: ApiResponseError = {
      error: 'Content not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 404 });
  }

  const transformedContent = transformContentToResponse(content);

  return json(transformedContent);
}

export async function DELETE(event: { params: ContentRouteParams; request: Request }): Promise<Response> {
  const { params } = event;

  // Validate params
  const paramsResult = validateParams(params as unknown as Record<string, string>, contentIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id } = paramsResult.data;

  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Check if user has permission to delete content (MAINTAINER or ADMIN only)
  if (!hasContentEditPermission(user.role)) {
    const error: ApiResponseError = {
      error: 'Forbidden: Insufficient permissions',
      status: 403,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 403 });
  }

  const deleted = await deleteContent(db, id);

  if (!deleted) {
    const error: ApiResponseError = {
      error: 'Content not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 404 });
  }

  return json({ success: true });
}
