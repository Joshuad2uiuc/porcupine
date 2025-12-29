import { json } from '@solidjs/router';

import { createPasswordResetToken } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { emailService } from '../../../lib/email';

import { internalServerError } from '~/lib/apiHelpers';
import { ErrorLogger } from '~/shared/utils/errorHandling';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { forgotPasswordSchema } from '~/shared/validation/schemas';

interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  previewUrl?: string;
}

export async function POST({ request }: { request: Request }): Promise<Response> {
  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(request, forgotPasswordSchema);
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
    const response: ForgotPasswordResponse = {
      success: true,
      message: 'If this email is associated with an account, you will receive a password reset link shortly.'
    };
    return json(response);
  }

  // Use the enhanced createPasswordResetToken function
  const tokenResult = await createPasswordResetToken(email.toLowerCase());

  if (!tokenResult.success) {
    // For security, don't reveal if email exists or not
    const response: ForgotPasswordResponse = {
      success: true,
      message: 'If this email is associated with an account, you will receive a password reset link shortly.'
    };
    return json(response);
  }

  const { token, expiresAt } = tokenResult.data;

  // Generate reset link URL
  const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
  const resetLink = `${baseUrl}/auth/reset-password/${token}`;

  // Send password reset email
  const result = await emailService.sendPasswordResetEmail({
    to: email,
    name: user.name,
    resetLink,
    expiresAt
  });

  if (!result.success) {
    ErrorLogger.error(
      `Password reset email failed: ${result.error ?? 'No error details'}`,
      'AUTH_PASSWORD_RESET'
    );

    return internalServerError('Failed to send password reset email');
  }

  const response: ForgotPasswordResponse = {
    success: true,
    message: 'Password reset link sent successfully',
    ...(process.env.NODE_ENV === 'development' && result.previewUrl ? { previewUrl: result.previewUrl } : {})
  };
  return json(response);
}
