import { json } from '@solidjs/router';
import { z } from 'zod';

import { db } from '~/lib/db';
import { requireRoleOrForbidden } from '~/lib/middlewareHelpers';
import { MAX_NAME_LENGTH, MAX_HANDLE_LENGTH } from '~/shared/constants/validation';
import type { AdminUserRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';

// Zod schema for user update validation
const updateUserSchema = z.object({
  name: z.string().min(1, 'Name cannot be empty').max(MAX_NAME_LENGTH, 'Name too long').optional(),
  handle: z.string().min(1, 'Handle cannot be empty').max(MAX_HANDLE_LENGTH, 'Handle too long').optional(),
  role: z.enum(['USER', 'MAINTAINER', 'ADMIN']).optional()
});

interface UpdateUserResponse {
  user: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
    createdAt: Date;
  };
  message: string;
}

export const GET: AuthenticatedRouteHandlerWithParams<AdminUserRouteParams> = async(event) => {
  const user = event.locals.user;
  const { userId } = event.params;

  // Check role-based permissions
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Admin or Maintainer role required');
  if (roleCheckResult) {return roleCheckResult;}

  const targetUser = await db.user.findUnique({
    where: { id: userId },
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
          following: true
        }
      }
    }
  });

  if (!targetUser) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  return json({ user: targetUser });
};

export const PATCH: AuthenticatedRouteHandlerWithParams<AdminUserRouteParams> = async(event) => {
  const user = event.locals.user;
  const { userId } = event.params;

  // Check role-based permissions (user is guaranteed non-null after this check)
  const roleCheckResult = requireRoleOrForbidden(user, 'MAINTAINER', 'Admin or Maintainer role required');
  if (roleCheckResult) {return roleCheckResult;}

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, updateUserSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { name, handle, role } = bodyResult.data;

  // Prevent non-admins from changing roles to ADMIN
  if (user.role !== 'ADMIN' && role === 'ADMIN') {
    return json({ error: 'Only admins can assign admin role' }, { status: 403 });
  }

  // Prevent users from demoting themselves
  if (userId === user.id && role && role !== user.role) {
    return json({ error: 'Cannot change your own role' }, { status: 403 });
  }

  // Check if handle is already taken (if being updated)
  if (handle) {
    const existingUser = await db.user.findFirst({
      where: {
        handle,
        NOT: { id: userId }
      }
    });

    if (existingUser) {
      return json({ error: 'Handle already exists' }, { status: 409 });
    }
  }

  interface UserUpdateData {
    name?: string;
    handle?: string;
    role?: 'USER' | 'MAINTAINER' | 'ADMIN';
  }

  const updateData: UserUpdateData = {};
  if (name) {
    updateData.name = name;
  }
  if (handle) {
    updateData.handle = handle;
  }
  if (role) {
    updateData.role = role;
  }

  const updatedUser = await db.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      role: true,
      createdAt: true
    }
  });

  const response: UpdateUserResponse = { user: updatedUser, message: 'User updated successfully' };
  return json(response);
};

export const DELETE: AuthenticatedRouteHandlerWithParams<AdminUserRouteParams> = async(event) => {
  const user = event.locals.user;
  const { userId } = event.params;

  // Only admins can delete users (user is guaranteed non-null after this check)
  const roleCheckResult = requireRoleOrForbidden(user, 'ADMIN', 'Admin role required');
  if (roleCheckResult) {return roleCheckResult;}

  // Prevent users from deleting themselves
  if (userId === user.id) {
    return json({ error: 'Cannot delete your own account' }, { status: 403 });
  }

  // Check if user exists
  const targetUser = await db.user.findUnique({
    where: { id: userId }
  });

  if (!targetUser) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  // Delete the user (cascading deletes will handle related records)
  await db.user.delete({
    where: { id: userId }
  });

  return json({ message: 'User deleted successfully' });
};
