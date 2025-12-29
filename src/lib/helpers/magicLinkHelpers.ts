/**
 * Magic Link Helper Functions
 *
 * This module contains helper functions for magic link authentication
 * to reduce complexity in route handlers.
 */

import crypto from 'crypto';

import type { MagicLinkToken, PrismaClient } from '@prisma/client';

import type { ApiResponseError } from '~/shared/types/api';

/**
 * Validates magic link token exists
 * @param token - The raw token from the URL (will be hashed before lookup)
 */
export async function validateTokenExists(
  token: string,
  db: PrismaClient
): Promise<{ token: MagicLinkToken | null; error: ApiResponseError | null }> {
  // Hash the token before lookup (tokens are stored hashed in the database)
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const magicLinkToken = await db.magicLinkToken.findUnique({
    where: { tokenHash: hashedToken }
  });

  if (!magicLinkToken) {
    return {
      token: null,
      error: {
        error: 'Invalid magic link token',
        status: 400,
        timestamp: new Date().toISOString()
      }
    };
  }

  return { token: magicLinkToken, error: null };
}

/**
 * Validates token has not expired
 */
export async function validateTokenNotExpired(
  token: MagicLinkToken,
  db: PrismaClient
): Promise<ApiResponseError | null> {
  if (token.expiresAt < new Date()) {
    // Clean up expired token
    await db.magicLinkToken.delete({
      where: { id: token.id }
    });

    return {
      error: 'Magic link has expired',
      status: 400,
      timestamp: new Date().toISOString()
    };
  }

  return null;
}

/**
 * Validates token has not been used
 */
export function validateTokenNotUsed(token: MagicLinkToken): ApiResponseError | null {
  if (token.usedAt) {
    return {
      error: 'Magic link has already been used',
      status: 400,
      timestamp: new Date().toISOString()
    };
  }

  return null;
}

/**
 * Finds user by email
 */
export async function findUserByEmail(
  email: string,
  db: PrismaClient
): Promise<{ user: { id: string } | null; error: ApiResponseError | null }> {
  const user = await db.user.findUnique({
    where: { email }
  });

  if (!user) {
    return {
      user: null,
      error: {
        error: 'User not found',
        status: 400,
        timestamp: new Date().toISOString()
      }
    };
  }

  return { user, error: null };
}

/**
 * Marks token as used
 */
export async function markTokenAsUsed(
  tokenId: string,
  db: PrismaClient
): Promise<void> {
  await db.magicLinkToken.update({
    where: { id: tokenId },
    data: { usedAt: new Date() }
  });
}

/**
 * Determines redirect URL from request
 * Only allows relative paths starting with a single /
 * Blocks /login and /register to prevent redirect loops
 * Blocks // which browsers interpret as protocol-relative URLs (open redirect vulnerability)
 */
export function getRedirectUrl(request: Request): string {
  const url = new URL(request.url);
  const redirectParam = url.searchParams.get('redirect');

  // Only allow relative paths starting with single /
  // Block /login and /register to prevent redirect loops
  // Block // which browsers interpret as protocol-relative URLs
  if (
    redirectParam &&
    redirectParam.startsWith('/') &&
    !redirectParam.startsWith('//') &&
    redirectParam !== '/login' &&
    redirectParam !== '/register'
  ) {
    return redirectParam;
  }

  return '/';
}
