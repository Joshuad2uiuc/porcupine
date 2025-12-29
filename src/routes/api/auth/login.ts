import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import { loginRateLimit, getClientIp, createRateLimitResponse } from '~/lib/rateLimit';
import { authenticateUser } from '~/lib/services/authService';
import { SESSION_DURATION_DAYS, HOURS_PER_DAY, MINUTES_PER_HOUR, SECONDS_PER_MINUTE } from '~/shared/constants/time';
import type { LoginRouteResponse, ApiResponseError } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { loginSchema } from '~/shared/validation/schemas';

export async function POST({ request }: { request: Request }): Promise<Response> {
  // Rate limit check: 5 attempts per 15 minutes per IP
  const clientIp = getClientIp(request);
  const rateLimitResult = loginRateLimit(clientIp);
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(request, loginSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { email, password } = validationResult.data;

  // Authenticate user
  const authResult = await authenticateUser(db, { email, password });

  if (!authResult) {
    const errorResponse: ApiResponseError = {
      error: 'Invalid credentials',
      status: 401,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 401 });
  }

  const { user, sessionId } = authResult;

  // Create response with user data only (session is HTTP-only cookie)
  const responseData: LoginRouteResponse = {
    user
  };

  const response = json(responseData);

  // Set HTTP-only session cookie for 7 days
  const isProduction = process.env.NODE_ENV === 'production';

  // Get the request URL to determine the domain
  const requestUrl = new URL(request.url);
  const hostname = requestUrl.hostname;
  const isHttps = requestUrl.protocol === 'https:';

  const cookieOptions = [
    `session=${sessionId}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_DURATION_DAYS * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE}`,
    ...(isHttps ? ['Secure'] : []) // Only use Secure for HTTPS connections
  ];

  // In production with load balancer, don't set Domain attribute to allow cross-subdomain cookies
  // This lets the cookie work with load balancer URLs
  if (isProduction && hostname.includes('amazonaws.com')) {
    // For AWS load balancers, let the browser determine the domain scope
  } else if (!hostname.includes('localhost') && !hostname.includes('127.0.0.1')) {
    // For custom domains, set explicit domain
    cookieOptions.push(`Domain=${hostname}`);
  }

  const cookieString = cookieOptions.join('; ');

  response.headers.set('Set-Cookie', cookieString);

  return response;
}
