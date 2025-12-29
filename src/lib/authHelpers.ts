import type { User } from '@prisma/client';
import { json } from '@solidjs/router';

/**
 * Helper function to require authentication in API routes
 * Uses the user data stored by the auth middleware
 */
export function requireAuth(event: { request: Request; locals?: { user?: User } }): { user: User } | Response {
  const user = event.locals?.user;

  if (!user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  return { user };
}

/**
 * Helper function to get optional user (for routes that work with or without auth)
 */
export function getOptionalUser(event: { locals?: { user?: User } }): User | null {
  return event.locals?.user ?? null;
}

/**
 * Helper function to extract session ID from request
 * This is the same logic used in the middleware
 */
export function extractSessionId(request: Request): string | null {
  // Check for session ID in header first
  let sessionId = request.headers.get('x-session-id');

  // If no header session, check for session cookie
  if (!sessionId) {
    const cookieHeader = request.headers.get('cookie');
    if (cookieHeader) {
      const cookies = new Map<string, string>();
      cookieHeader.split(';').forEach(cookie => {
        const trimmedCookie = cookie.trim();
        const equalIndex = trimmedCookie.indexOf('=');
        if (equalIndex > 0) {
          const name = trimmedCookie.substring(0, equalIndex);
          const value = trimmedCookie.substring(equalIndex + 1);
          if (name && value) {
            cookies.set(name, value);
          }
        }
      });
      sessionId = cookies.get('session') ?? null;
    }
  }

  return sessionId;
}
