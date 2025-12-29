import { json } from '@solidjs/router';

import { badRequest, conflict, created } from '~/lib/apiHelpers';
import { db } from '~/lib/db';
import { requireRoleOrForbidden } from '~/lib/middlewareHelpers';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody } from '~/shared/validation/helpers';
import { createDomainSchema } from '~/shared/validation/schemas';

export const GET: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;

  // Check for MAINTAINER or ADMIN role
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Maintainer or Admin role required');
  if (roleCheckResult) {
    return roleCheckResult;
  }

  const url = new URL(event.request.url);
  const searchQuery = url.searchParams.get('search');
  const limitParam = url.searchParams.get('limit');
  const limit = limitParam ? Number.parseInt(limitParam) : null; // No default limit for admin use

  const whereClause: Record<string, unknown> = {};

  // If search query is provided, filter by name
  if (searchQuery?.trim()) {
    whereClause.name = {
      contains: searchQuery.trim(),
      mode: 'insensitive'
    };
  }

  const domains = await db.domain.findMany({
    where: whereClause,
    orderBy: [
      { status: 'asc' }, // Show pending first, then approved, then denied
      { isBlocked: 'asc' }, // Show allowed domains first
      { name: 'asc' }
    ],
    ...(limit && { take: limit }) // Only apply limit if specified
  });

  return json(domains);
};

export const POST: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;

  // Check for MAINTAINER or ADMIN role
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Maintainer or Admin role required');
  if (roleCheckResult) {
    return roleCheckResult;
  }

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, createDomainSchema);
  if (!validationResult.success) {
    const errorMessage = validationResult.error.errors.map(e => e.message).join(', ');
    return badRequest(errorMessage);
  }

  const { name, type, isBlocked, status } = validationResult.data;

  // Normalize domain name (remove www, convert to lowercase)
  const normalizedName = name.toLowerCase().replace(/^www\./, '').trim();

  if (!normalizedName) {
    return badRequest('Invalid domain name');
  }

  // Check if domain already exists
  const existingDomain = await db.domain.findFirst({
    where: { name: normalizedName }
  });

  if (existingDomain) {
    return conflict('Domain already exists');
  }

  const domain = await db.domain.create({
    data: {
      name: normalizedName,
      type,
      // Use provided status, or default to APPROVED for admin-created domains
      status: status,
      isBlocked: isBlocked
    }
  });

  return created(domain);
};
