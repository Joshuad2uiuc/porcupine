import { createSession } from '~/lib/auth';
import { db } from '~/lib/db';
import {
  validateTokenExists,
  validateTokenNotExpired,
  validateTokenNotUsed,
  findUserByEmail,
  markTokenAsUsed,
  getRedirectUrl
} from '~/lib/helpers/magicLinkHelpers';
import { SESSION_DURATION_DAYS, HOURS_PER_DAY, MINUTES_PER_HOUR, SECONDS_PER_MINUTE } from '~/shared/constants/time';
import type { ApiResponseError } from '~/shared/types/api';

interface MagicLinkTokenParams {
  token: string;
}

export async function GET({ request, params }: { request: Request; params: MagicLinkTokenParams }): Promise<Response> {
  const token = params.token;

  if (!token) {
    const errorResponse: ApiResponseError = {
      error: 'Token is required',
      status: 400,
      timestamp: new Date().toISOString()
    };
    return new Response(JSON.stringify(errorResponse), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Validate token exists
  const { token: magicLinkToken, error: tokenError } = await validateTokenExists(token, db);
  if (tokenError || !magicLinkToken) {
    const DEFAULT_ERROR_STATUS = 400;
    return new Response(JSON.stringify(tokenError), {
      status: tokenError?.status ?? DEFAULT_ERROR_STATUS,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Validate token not expired
  const expiredError = await validateTokenNotExpired(magicLinkToken, db);
  if (expiredError) {
    return new Response(JSON.stringify(expiredError), {
      status: expiredError.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Validate token not used
  const usedError = validateTokenNotUsed(magicLinkToken);
  if (usedError) {
    return new Response(JSON.stringify(usedError), {
      status: usedError.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Find user by email
  const { user, error: userError } = await findUserByEmail(magicLinkToken.email, db);
  if (userError || !user) {
    const DEFAULT_ERROR_STATUS = 400;
    return new Response(JSON.stringify(userError), {
      status: userError?.status ?? DEFAULT_ERROR_STATUS,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Mark token as used
  await markTokenAsUsed(magicLinkToken.id, db);

  // Create user session
  const sessionToken = await createSession(user.id);

  // Set session cookie and perform 302 redirect
  const headers = new Headers();
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = [
    `session=${sessionToken}`,
    'HttpOnly',
    isProduction ? 'Secure' : '',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_DURATION_DAYS * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE}`
  ].filter(Boolean).join('; ');

  headers.set('Set-Cookie', cookieOptions);

  // Determine redirect URL
  const redirectUrl = getRedirectUrl(request);

  // Perform 302 redirect to automatically log the user in
  headers.set('Location', redirectUrl);
  return new Response(null, {
    status: 302,
    headers
  });
}
