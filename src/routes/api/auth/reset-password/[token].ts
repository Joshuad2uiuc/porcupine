import { json } from '@solidjs/router';

import { createSession, validatePasswordResetToken, usePasswordResetToken, hashPassword } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

import { withSessionCookie, badRequest } from '~/lib/apiHelpers';
import { validateParams, validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { tokenParamSchema, resetPasswordBodySchema } from '~/shared/validation/schemas';

interface ResetPasswordTokenParams {
  token: string;
}

interface ResetPasswordValidationResponse {
  success: boolean;
  user: {
    email: string;
    name: string;
    handle: string;
  };
}


interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export async function GET({ params }: { params: ResetPasswordTokenParams }): Promise<Response> {
  // Validate params
  const paramsResult = validateParams(
    params as unknown as Record<string, string>,
    tokenParamSchema
  );
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { token } = paramsResult.data;

  // Validate password reset token
  const tokenData = await validatePasswordResetToken(token);

  if (!tokenData) {
    return badRequest('Invalid or expired password reset token');
  }

  // Get user info for the reset form
  const user = await db.user.findUnique({
    where: { id: tokenData.userId },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true
    }
  });

  if (!user) {
    return badRequest('Invalid password reset token');
  }

  // Return user info for the reset form
  const response: ResetPasswordValidationResponse = {
    success: true,
    user: {
      email: user.email,
      name: user.name,
      handle: user.handle
    }
  };
  return json(response);
}

export async function POST(
  { request, params }: { request: Request; params: ResetPasswordTokenParams }
): Promise<Response> {
  // Validate params
  const paramsResult = validateParams(
    params as unknown as Record<string, string>,
    tokenParamSchema
  );
  if (!paramsResult.success) {
    return createValidationErrorResponse(paramsResult.error);
  }
  const { token } = paramsResult.data;

  // Validate request body with Zod schema (includes password strength validation)
  const bodyResult = await validateRequestBody(request, resetPasswordBodySchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { password } = bodyResult.data;

  // Validate password reset token
  const tokenData = await validatePasswordResetToken(token);

  if (!tokenData) {
    return badRequest('Invalid or expired password reset token');
  }

  // Hash the new password using the enhanced function
  const passwordHash = await hashPassword(password);

  // Update user's password and mark token as used
  await db.user.update({
    where: { id: tokenData.userId },
    data: { passwordHash }
  });

  // Mark token as used
  await usePasswordResetToken(token);

  // Delete existing sessions for this user (prevents session fixation)
  await db.session.deleteMany({ where: { userId: tokenData.userId } });

  // Create user session
  const sessionToken = await createSession(tokenData.userId);

  const response: ResetPasswordResponse = {
    success: true,
    message: 'Password reset successfully'
  };

  // Set session cookie and return response
  return withSessionCookie(json(response), sessionToken, request);
}
