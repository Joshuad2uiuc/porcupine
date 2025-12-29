import { json } from '@solidjs/router';

import { badRequest, createSessionCookie } from '~/lib/apiHelpers';
import { hashPassword, createSession } from '~/lib/auth';
import { db } from '~/lib/db';
import { emailService } from '~/lib/email';
import { registerRateLimit, getClientIp, createRateLimitResponse } from '~/lib/rateLimit';
import type { RegisterRouteResponse } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { registerSchema } from '~/shared/validation/schemas';

export async function POST({ request }: { request: Request }): Promise<Response> {
  // Rate limit check: 3 attempts per hour per IP
  const clientIp = getClientIp(request);
  const rateLimitResult = registerRateLimit(clientIp);
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(request, registerSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { email, password, name, handle } = validationResult.data;

  // Check if user already exists
  const existingUser = await db.user.findFirst({
    where: {
      OR: [
        { email },
        { handle }
      ]
    }
  });

  if (existingUser) {
    return badRequest('User already exists');
  }

  const passwordHash = await hashPassword(password);

  // Use transaction to create user and queue together
  const user = await db.user.create({
    data: {
      email,
      passwordHash,
      name,
      handle
    }
  });

  // Create queue for new user
  await db.queue.create({
    data: {
      userId: user.id
    }
  });

  const sessionId = await createSession(user.id);

  // Send welcome email (don't fail registration if email fails)
  emailService.sendWelcomeEmail({
    to: user.email,
    name: user.name
  }).catch(() => {});

  // Create response with user data only (session is HTTP-only cookie)
  const responseData: RegisterRouteResponse = {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      role: user.role,
    }
  };

  const response = json(responseData);
  response.headers.set('Set-Cookie', createSessionCookie(sessionId, request));

  return response;
}
