import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { ApiResponseError, DomainRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Domain status update request interface
interface DomainStatusUpdateRequest {
  status: 'PENDING' | 'APPROVED' | 'DENIED';
}

export const PATCH: AuthenticatedRouteHandlerWithParams<DomainRouteParams> = async(event) => {
  const { id } = event.params;
  const { status }: DomainStatusUpdateRequest = await event.request.json();


  if (!id) {
    const errorResponse: ApiResponseError = {
      error: 'Domain ID is required',
      status: 400,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 400 });
  }

  if (!['PENDING', 'APPROVED', 'DENIED'].includes(status)) {
    const errorResponse: ApiResponseError = {
      error: 'Status must be one of: PENDING, APPROVED, DENIED',
      status: 400,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 400 });
  }

  // Check if domain exists
  const existingDomain = await db.domain.findUnique({
    where: { id }
  });

  if (!existingDomain) {
    const errorResponse: ApiResponseError = {
      error: 'Domain not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 404 });
  }

  // Update domain status
  const domain = await db.domain.update({
    where: { id },
    data: { status }
  });

  return json(domain);
};