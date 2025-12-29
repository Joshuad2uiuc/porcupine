/**
 * Authentication Middleware Utilities
 *
 * Core authentication logic for middleware processing
 */

import type { User } from '@prisma/client';

import { validateSession } from './auth';
import { extractSessionId } from './authHelpers';
import { createAuthError } from './responseHelpers';

export interface AuthenticationResult {
  success: boolean;
  user?: User;
  error?: Response;
}

export interface AuthenticationContext {
  request: Request;
  pathname: string;
  userAgent: string;
  sessionId?: string;
}

export interface AuthenticatedLocals {
  user: User;
}

/**
 * Process authentication for a request
 */
export const processAuthentication = async(request: Request): Promise<AuthenticationResult> => {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const userAgent = request.headers.get('user-agent') ?? 'unknown';

  const context: AuthenticationContext = {
    request,
    pathname,
    userAgent: userAgent.substring(0, 100) // Truncate for logs
  };

  // Extract session ID from cookies or headers
  const sessionId = extractSessionId(request);
  if (sessionId) {
    context.sessionId = sessionId;
  }

  if (!sessionId) {
    return {
      success: false,
      error: createAuthError('No session found')
    };
  }

  // Validate session with database
  const user = await validateSession(sessionId);

  if (!user) {
    return {
      success: false,
      error: createAuthError('Invalid or expired session')
    };
  }

  return {
    success: true,
    user
  };
};

/**
 * Create request context for logging
 */
export const createRequestContext = (request: Request) => {
  const url = new URL(request.url);
  const userAgent = request.headers.get('user-agent') ?? 'unknown';

  return {
    pathname: url.pathname,
    method: request.method,
    userAgent: userAgent.substring(0, 100), // Truncate for logs
    headers: Object.fromEntries(
      [...request.headers.entries()].filter(([key]) =>
        !key.toLowerCase().includes('authorization') &&
        !key.toLowerCase().includes('cookie')
      )
    ),
    timestamp: new Date().toISOString()
  };
};

/**
 * Attach user to event locals
 */
export const attachUserToEvent = (event: { locals: AuthenticatedLocals | Record<string, never> }, user: User): void => {
  event.locals = { user };
};

/**
 * Log when SSR routes are bypassed
 */
export const logSSRRouteBypass = (_pathname: string, _method: string): void => {
  // Optional: Add logging if needed
  // console.log(`[Middleware] Bypassing SSR route: ${method} ${pathname}`);
};

/**
 * Log when public routes are bypassed
 */
export const logPublicRouteBypass = (_pathname: string): void => {
  // Optional: Add logging if needed
  // console.log(`[Middleware] Bypassing public route: ${pathname}`);
};
