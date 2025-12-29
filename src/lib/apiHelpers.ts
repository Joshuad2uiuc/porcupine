/**
 * API Route Helpers
 *
 * Reusable utilities for API routes to DRY up common patterns:
 * - Session cookie handling
 * - Error responses
 * - Standard response formatting
 * - Redaction utilities for logging
 */

import { json } from '@solidjs/router';

import {
  HTTP_BAD_REQUEST,
  HTTP_UNAUTHORIZED,
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_CONFLICT,
  HTTP_UNPROCESSABLE_ENTITY,
  HTTP_INTERNAL_SERVER_ERROR
} from '~/shared/constants/httpStatus';
import { SESSION_DURATION_DAYS, HOURS_PER_DAY, MINUTES_PER_HOUR, SECONDS_PER_MINUTE } from '~/shared/constants/time';
import type { ApiResponseError } from '~/shared/types/api';

// Redaction constants
const TOKEN_VISIBLE_CHARS = 8;
const TOKEN_MAX_REDACTED_CHARS = 32;
const EMAIL_VISIBLE_CHARS = 2;
const EMAIL_MAX_REDACTED_CHARS = 8;

// ============================================================================
// Redaction Utilities for Logging
// ============================================================================

/**
 * Redacts a token for logging purposes
 * Shows only the first 8 characters followed by asterisks
 */
export function redactToken(token: string): string {
  if (!token || token.length <= TOKEN_VISIBLE_CHARS) {
    return '*'.repeat(TOKEN_VISIBLE_CHARS);
  }
  return `${token.substring(0, TOKEN_VISIBLE_CHARS)}${'*'.repeat(Math.min(token.length - TOKEN_VISIBLE_CHARS, TOKEN_MAX_REDACTED_CHARS))}`;
}

/**
 * Redacts an email address for logging purposes
 * Shows only the first 2 characters of the local part and the domain
 */
export function redactEmail(email: string): string {
  if (!email.includes('@')) {
    return `${'*'.repeat(EMAIL_VISIBLE_CHARS)}@**.**`;
  }
  const [local, domain] = email.split('@');
  if (!local || !domain) {
    return `${'*'.repeat(EMAIL_VISIBLE_CHARS)}@**.**`;
  }
  if (local.length <= EMAIL_VISIBLE_CHARS) {
    return `${'*'.repeat(EMAIL_VISIBLE_CHARS)}@${domain}`;
  }
  return `${local.substring(0, EMAIL_VISIBLE_CHARS)}${'*'.repeat(Math.min(local.length - EMAIL_VISIBLE_CHARS, EMAIL_MAX_REDACTED_CHARS))}@${domain}`;
}

// ============================================================================
// Session Cookie Utilities
// ============================================================================

interface CookieOptions {
  maxAge?: number // in seconds
  secure?: boolean
  httpOnly?: boolean
  sameSite?: 'Lax' | 'Strict' | 'None'
  path?: string
}

/**
 * Creates a standardized session cookie header
 *
 * Note: We don't set the Domain attribute, letting the browser automatically
 * scope the cookie to the current hostname. This is more secure and works
 * correctly across different environments.
 */
export function createSessionCookie(
  sessionId: string,
  request: Request,
  options: Partial<CookieOptions> = {}
): string {
  const isHttps = new URL(request.url).protocol === 'https:';

  const defaults: CookieOptions = {
    maxAge: SESSION_DURATION_DAYS * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE,
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    secure: isHttps, // Only use Secure for HTTPS connections
  };

  const finalOptions = { ...defaults, ...options };

  const cookieParts = [
    `session=${sessionId}`,
    finalOptions.httpOnly ? 'HttpOnly' : null,
    `SameSite=${finalOptions.sameSite}`,
    `Path=${finalOptions.path}`,
    `Max-Age=${finalOptions.maxAge}`,
    finalOptions.secure ? 'Secure' : null,
  ].filter(Boolean);

  return cookieParts.join('; ');
}

/**
 * Creates a cookie deletion header
 */
export function deleteSessionCookie(): string {
  return 'session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0';
}

/**
 * Attaches a session cookie to a Response
 */
export function withSessionCookie(
  response: Response,
  sessionId: string,
  request: Request,
  options: Partial<CookieOptions> = {}
): Response {
  const cookie = createSessionCookie(sessionId, request, options);
  const headers = new Headers(response.headers);
  headers.set('Set-Cookie', cookie);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// ============================================================================
// Standard Error Responses
// ============================================================================

/**
 * Creates a standardized error response
 */
export function createErrorResponse(
  error: string,
  status: number,
  details?: Record<string, unknown>,
  code?: string,
  messageType?: 'error' | 'warning'
): Response {
  const errorResponse: ApiResponseError = {
    error,
    status,
    timestamp: new Date().toISOString(),
    ...(code && { code }),
    ...(messageType && { messageType }),
    ...(details && { details }),
  };
  return json(errorResponse, { status });
}

/**
 * Creates a 400 Bad Request response
 */
export function badRequest(error: string, details?: Record<string, unknown>): Response {
  return createErrorResponse(error, HTTP_BAD_REQUEST, details);
}

/**
 * Creates a 401 Unauthorized response
 */
export function unauthorized(error: string = 'Unauthorized', details?: Record<string, unknown>): Response {
  return createErrorResponse(error, HTTP_UNAUTHORIZED, details);
}

/**
 * Creates a 403 Forbidden response
 */
export function forbidden(error: string = 'Forbidden', details?: Record<string, unknown>): Response {
  return createErrorResponse(error, HTTP_FORBIDDEN, details);
}

/**
 * Creates a 404 Not Found response
 */
export function notFound(error: string = 'Not found', details?: Record<string, unknown>): Response {
  return createErrorResponse(error, HTTP_NOT_FOUND, details);
}

/**
 * Creates a 409 Conflict response
 */
export function conflict(error: string, details?: Record<string, unknown>, code?: string): Response {
  return createErrorResponse(error, HTTP_CONFLICT, details, code);
}

/**
 * Creates a 422 Unprocessable Entity response
 */
export function unprocessableEntity(error: string, details?: Record<string, unknown>, code?: string): Response {
  return createErrorResponse(error, HTTP_UNPROCESSABLE_ENTITY, details, code);
}

/**
 * Creates a 500 Internal Server Error response
 */
export function internalServerError(
  error: string = 'Internal server error',
  details?: Record<string, unknown>
): Response {
  return createErrorResponse(error, HTTP_INTERNAL_SERVER_ERROR, details);
}

// ============================================================================
// Success Response Helpers
// ============================================================================

/**
 * Creates a standardized success response
 */
export function ok<T>(data: T, status: number = 200): Response {
  return json(data, { status });
}

/**
 * Creates a 201 Created response
 */
export function created<T>(data: T): Response {
  return json(data, { status: 201 });
}

/**
 * Creates a 204 No Content response
 */
export function noContent(): Response {
  return new Response(null, { status: 204 });
}

