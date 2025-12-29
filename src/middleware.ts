/**
 * Global Authentication Middleware for SolidStart
 *
 * This middleware handles authentication for all API routes using HTTP-only cookies
 * and header-based session tokens. It runs before route handlers and attaches
 * the authenticated user to event.locals for easy access.
 *
 * Security headers are applied to all responses via onBeforeResponse.
 */

import { createMiddleware } from '@solidjs/start/middleware';

import {
  processAuthentication,
  logPublicRouteBypass,
  logSSRRouteBypass,
  attachUserToEvent
} from '~/lib/authMiddleware';
import {
  isPublicRoute,
  shouldBypassMiddleware
} from '~/lib/routeHelpers';

/**
 * Applies CORS headers to a response.
 * Only allows requests from explicitly configured origins.
 */
function applyCorsHeaders(headers: Headers, origin: string | null): void {
  const allowedOrigins = [process.env.APP_URL ?? 'http://localhost:3000'];
  if (origin && allowedOrigins.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token');
  }
}

/**
 * Applies security headers to a response.
 * These headers protect against common web vulnerabilities.
 */
function applySecurityHeaders(headers: Headers): void {
  // HSTS - Force HTTPS for 1 year, include subdomains
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Prevent clickjacking by denying all framing
  headers.set('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  headers.set('X-Content-Type-Options', 'nosniff');

  // Control referrer information sent with requests
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Disable access to sensitive browser features
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

export default createMiddleware({
  onRequest: async(event): Promise<void | Response> => {
    const { request } = event;
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Skip middleware for SSR routes and static assets
    if (shouldBypassMiddleware(pathname)) {
      logSSRRouteBypass(pathname, request.method);
      return;
    }

    // Skip authentication for public API routes
    if (isPublicRoute(pathname)) {
      logPublicRouteBypass(pathname);
      return;
    }

    // Process authentication
    const authResult = await processAuthentication(request);

    if (!authResult.success) {
      return authResult.error;
    }

    // Success! Attach user to event for route handlers
    if (authResult.user) {
      attachUserToEvent(event, authResult.user);
    }
  },

  onBeforeResponse(event): void {
    const { request, response } = event;

    // Apply security headers to all responses
    applySecurityHeaders(response.headers);

    // Apply CORS headers based on request origin
    const origin = request.headers.get('Origin');
    applyCorsHeaders(response.headers, origin);
  }
});
