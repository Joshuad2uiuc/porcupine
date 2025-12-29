import { json } from '@solidjs/router';

import { badRequest } from '~/lib/apiHelpers';
import { hashPassword, verifyPassword } from '~/lib/auth';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { changePasswordRateLimit, getClientIp, createRateLimitResponse } from '~/lib/rateLimit';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { changePasswordSchema } from '~/shared/validation/schemas';

/**
 * Change Password API Endpoint
 *
 * Allows authenticated users to change their password
 * Requires current password verification for security
 */

interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

export const POST: AuthenticatedRouteHandler = async(event) => {
  // Rate limit check: 5 attempts per 15 minutes per IP
  const clientIp = getClientIp(event.request);
  const rateLimitResult = changePasswordRateLimit(clientIp);
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  // Authenticate user
  const authResult = requireAuth(event);
  if (authResult instanceof Response) {
    return authResult;
  }
  const { user } = authResult;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, changePasswordSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { currentPassword, newPassword } = validationResult.data;

  // Get full user with password hash
  const fullUser = await db.user.findUnique({
    where: { id: user.id }
  });

  if (!fullUser) {
    return badRequest('User not found');
  }

  // Verify current password
  const isCurrentPasswordValid = await verifyPassword(currentPassword, fullUser.passwordHash);
  if (!isCurrentPasswordValid) {
    return badRequest('Current password is incorrect');
  }

  // Hash the new password
  const newPasswordHash = await hashPassword(newPassword);

  // Update user's password in database
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: newPasswordHash }
  });


  const response: ChangePasswordResponse = {
    success: true,
    message: 'Password changed successfully'
  };
  return json(response);
};
