import { json } from '@solidjs/router';
import { z } from 'zod';

import { db } from '~/lib/db';
import { requireRoleOrForbidden } from '~/lib/middlewareHelpers';
import { MAX_NAME_LENGTH, MAX_HANDLE_LENGTH } from '~/shared/constants/validation';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';

// Zod schema for user creation validation
const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(1, 'Name is required').max(MAX_NAME_LENGTH, 'Name too long'),
  handle: z.string().min(1, 'Handle is required').max(MAX_HANDLE_LENGTH, 'Handle too long'),
  role: z.enum(['USER', 'MAINTAINER', 'ADMIN']).optional().default('USER')
});

interface AdminUserListResponse {
  users: Array<{
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
    createdAt: Date;
    _count: {
      posts: number;
      lists: number;
      queues: number;
      followers: number;
      following: number;
      sessions: number;
    };
  }>;
}

interface CreateUserResponse {
  user?: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
    createdAt: Date;
  };
  message: string;
}

export const GET: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;

  // Check role-based permissions
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Admin or Maintainer role required');
  if (roleCheckResult) {return roleCheckResult;}

  const users = await db.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          lists: true,
          queues: true,
          followers: true,
          following: true,
          sessions: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const response: AdminUserListResponse = { users };
  return json(response);
};

export const POST: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user;

  // Check role-based permissions
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Admin or Maintainer role required');
  if (roleCheckResult) {return roleCheckResult;}

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, createUserSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { email, name, handle, role } = bodyResult.data;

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
    const conflictType = existingUser.email === email ? 'Email already exists' : 'Handle already exists';
    return json({ error: conflictType }, { status: 409 });
  }

  // Create user immediately without password (they'll need to reset it)
  const newUser = await db.user.create({
    data: {
      email,
      name,
      handle,
      role,
      passwordHash: '' // Empty password, user must reset
    },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      role: true,
      createdAt: true
    }
  });

  // Create queue for new user
  await db.queue.create({
    data: {
      userId: newUser.id
    }
  });

  return json({
    user: newUser,
    message: 'User created successfully (password reset required)'
  } satisfies CreateUserResponse);
};
