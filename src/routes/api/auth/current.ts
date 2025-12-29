import { json } from '@solidjs/router';

import { validateSession } from '~/lib/auth';
import { extractSessionId } from '~/lib/authHelpers';
import type { ApiResponseError, OptionalAuthRouteHandler } from '~/shared/types/api';

// Types

interface CurrentUserResponse {
  user: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
    createdAt: Date;
    type?: string;
  };
}

export const GET: OptionalAuthRouteHandler = async(event) => {
  // Check if we have a user from middleware first (faster path)
  if (event.locals.user) {
    return json({
      authenticated: true,
      user: {
        id: event.locals.user.id,
        email: event.locals.user.email,
        name: event.locals.user.name,
        handle: event.locals.user.handle,
        role: event.locals.user.role,
        createdAt: event.locals.user.createdAt
      }
    });
  }

  // Fallback to session validation for backward compatibility
  const sessionId = extractSessionId(event.request);

  if (!sessionId) {
    const errorResponse: ApiResponseError = {
      error: 'Unauthorized',
      status: 401,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 401 });
  }

  const user = await validateSession(sessionId);

  if (!user) {
    const errorResponse: ApiResponseError = {
      error: 'Unauthorized',
      status: 401,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 401 });
  }

  const response: CurrentUserResponse = {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      role: user.role,
      createdAt: user.createdAt
    }
  };

  return json(response);
};
