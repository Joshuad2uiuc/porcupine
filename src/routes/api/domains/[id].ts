import type { DomainType } from '@prisma/client';
import { json } from '@solidjs/router';

import { notFound, conflict } from '~/lib/apiHelpers';
import { db } from '~/lib/db';
import { requireRoleOrForbidden } from '~/lib/middlewareHelpers';
import type { DomainRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateParams, validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { domainIdParamSchema, updateDomainSchema } from '~/shared/validation/schemas';

// Domain deletion response interface
interface DomainDeleteResponse {
  message: string;
}

export const PATCH: AuthenticatedRouteHandlerWithParams<DomainRouteParams> = async(event) => {
  const user = event.locals.user;

  // Check for MAINTAINER or ADMIN role
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Maintainer or Admin role required');
  if (roleCheckResult) {
    return roleCheckResult;
  }

  // Validate params
  const paramsResult = validateParams(event.params as unknown as Record<string, unknown>, domainIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id } = paramsResult.data;

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, updateDomainSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const updates = bodyResult.data;

  // Check if domain exists
  const existingDomain = await db.domain.findUnique({
    where: { id }
  });

  if (!existingDomain) {
    return notFound('Domain not found');
  }

  // Update domain with proper type casting
  const domain = await db.domain.update({
    where: { id },
    data: {
      name: updates.name,
      type: updates.type as DomainType | undefined,
      isBlocked: updates.isBlocked
    }
  });

  return json(domain);
};

export const DELETE: AuthenticatedRouteHandlerWithParams<DomainRouteParams> = async(event) => {
  const user = event.locals.user;

  // Check for MAINTAINER or ADMIN role
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Maintainer or Admin role required');
  if (roleCheckResult) {
    return roleCheckResult;
  }

  // Validate params
  const paramsResult = validateParams(event.params as unknown as Record<string, unknown>, domainIdParamSchema);
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { id } = paramsResult.data;

  // Check if domain exists
  const existingDomain = await db.domain.findUnique({
    where: { id },
    include: {
      contents: true
    }
  });

  if (!existingDomain) {
    return notFound('Domain not found');
  }

  // Check if domain has associated content
  if (existingDomain.contents.length > 0) {
    return conflict(
      `Cannot delete domain "${existingDomain.name}" because it has ${existingDomain.contents.length} associated content items. Please remove or reassign the content first.`
    );
  }

  // Delete domain
  await db.domain.delete({
    where: { id }
  });

  const response: DomainDeleteResponse = {
    message: 'Domain deleted successfully'
  };

  return json(response);
};
