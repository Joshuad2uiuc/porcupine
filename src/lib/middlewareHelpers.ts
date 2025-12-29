/**
 * Helper functions for working with middleware-authenticated routes
 */

import type { User } from '@prisma/client';
import { json } from '@solidjs/router';

import type { Result } from '~/shared/types/utility';


export interface AuthenticatedEvent {
  locals?: {
    user?: User;
  };
  request?: Request;
}

/**
 * Get the authenticated user from middleware
 * This user is guaranteed to exist for protected routes
 *
 * @deprecated Use event.locals.user directly with AuthenticatedRouteHandler types
 */
export function getAuthenticatedUser(event: unknown): Result<User, Error> {
  const typedEvent = event as { locals?: { user?: User } };
  if (!typedEvent.locals?.user) {
    return {
      success: false,
      error: new Error('User not authenticated')
    };
  }
  return {
    success: true,
    data: typedEvent.locals.user
  };
}

/**
 * Get role level for comparison
 */
function getRoleLevel(role: string): number {
  switch (role) {
    case 'USER':
      return 0;
    case 'MAINTAINER':
      return 1;
    case 'ADMIN':
      return 2;
    default:
      return 0;
  }
}

/**
 * Check if user has required role
 */
export function requireRole(
  user: User,
  requiredRole: 'ADMIN' | 'MAINTAINER' | 'USER'
): boolean {
  const userRoleLevel = getRoleLevel(user.role);
  const requiredRoleLevel = getRoleLevel(requiredRole);

  return userRoleLevel >= requiredRoleLevel;
}

/**
 * Create a forbidden response for insufficient permissions
 */
export function createForbiddenResponse(message: string = 'Insufficient permissions'): Response {
  return json(
    {
      error: 'Forbidden',
      message,
      status: 403,
      timestamp: new Date().toISOString()
    },
    { status: 403 }
  );
}

/**
 * Require specific role or return forbidden response
 */
export function requireRoleOrForbidden(
  user: User | undefined,
  requiredRole: 'ADMIN' | 'MAINTAINER' | 'USER',
  message?: string
): Response | null {
  if (!user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!requireRole(user, requiredRole)) {
    return createForbiddenResponse(
      message ?? `${requiredRole} role required`
    );
  }
  return null;
}

