import crypto from 'crypto';

import { json } from '@solidjs/router';

import { db } from '../../../lib/db';
import { emailService } from '../../../lib/email';
import { magicLinkRateLimit, getClientIp, createRateLimitResponse } from '../../../lib/rateLimit';

import type { ApiResponseError } from '~/shared/types/api';
import { ErrorLogger } from '~/shared/utils/errorHandling';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { magicLinkSchema } from '~/shared/validation/schemas';

interface MagicLinkResponse {
  success: boolean;
  message: string;
  previewUrl?: string;
}

export async function POST({ request }: { request: Request }): Promise<Response> {
  // Rate limit check: 3 attempts per 15 minutes per IP
  const clientIp = getClientIp(request);
  const rateLimitResult = magicLinkRateLimit(clientIp);
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(request, magicLinkSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { email } = validationResult.data;

  // Check if user exists
  const user = await db.user.findUnique({
    where: { email: email.toLowerCase() }
  });

  if (!user) {
    // For security, don't reveal if email exists or not
    const response: MagicLinkResponse = {
      success: true,
      message: 'If this email is associated with an account, you will receive a magic link shortly.'
    };
    return json(response);
  }

  // Clean up expired tokens
  await db.magicLinkToken.deleteMany({
    where: {
      expiresAt: { lte: new Date() }
    }
  });

  // Generate magic link token
  const token = crypto.randomUUID();
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiration

  // Create magic link token (store hashed version)
  await db.magicLinkToken.create({
    data: {
      email: email.toLowerCase(),
      tokenHash: hashedToken,
      expiresAt
    }
  });

  // Generate magic link URL - point directly to API endpoint for authentication
  const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
  const magicLink = `${baseUrl}/api/auth/magic-link/${token}`;

  // Send magic link email
  const result = await emailService.sendMagicLinkEmail({
    to: email,
    magicLink,
    expiresAt
  });

  if (!result.success) {
    ErrorLogger.error(
      `Magic link email failed: ${result.error ?? 'No error details'}`,
      'AUTH_MAGIC_LINK'
    );

    const errorResponse: ApiResponseError = {
      error: 'Failed to send magic link email',
      status: 500,
      timestamp: new Date().toISOString()
    };
    return json(errorResponse, { status: 500 });
  }

  const response: MagicLinkResponse = {
    success: true,
    message: 'Magic link sent successfully',
    previewUrl: result.previewUrl // Only in development
  };
  return json(response);
}
