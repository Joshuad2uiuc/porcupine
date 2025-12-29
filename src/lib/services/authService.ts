/**
 * Auth Service
 *
 * Business logic for authentication operations, separated from route handlers.
 */

import type { PrismaClient } from '@prisma/client';

import { verifyPassword, createSession } from '~/lib/auth';
import {
  MAX_FAILED_LOGIN_ATTEMPTS,
  LOCKOUT_DURATION_MINUTES,
  SECONDS_PER_MINUTE,
  MS_PER_SECOND
} from '~/shared/constants/validation';

export interface LoginParams {
  email: string
  password: string
}

export interface LoginResult {
  user: {
    id: string
    email: string
    name: string
    handle: string
    role: string
  }
  sessionId: string
}

/**
 * Authenticate user with email and password
 */
export async function authenticateUser(
  db: PrismaClient,
  params: LoginParams
): Promise<LoginResult | null> {
  const { email, password } = params;

  // Find user by email
  const user = await db.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      role: true,
      passwordHash: true,
      failedLoginAttempts: true,
      lockedUntil: true
    }
  });

  if (!user) {
    return null;
  }

  // Check if account is locked
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return null;
  }

  // Verify password
  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    // Increment failed attempts and potentially lock account
    const newFailedAttempts = user.failedLoginAttempts + 1;
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: { increment: 1 },
        lastFailedLoginAt: new Date(),
        ...(newFailedAttempts >= MAX_FAILED_LOGIN_ATTEMPTS ? {
          lockedUntil: new Date(Date.now() + LOCKOUT_DURATION_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND)
        } : {})
      }
    });
    return null;
  }

  // Reset failed login attempts on successful login
  await db.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lastFailedLoginAt: null,
      lockedUntil: null
    }
  });

  // Delete existing sessions for this user (prevents session fixation)
  await db.session.deleteMany({ where: { userId: user.id } });

  // Create session
  const sessionId = await createSession(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      role: user.role
    },
    sessionId
  };
}

/**
 * Create a new user account
 */
export async function createUserAccount(
  db: PrismaClient,
  email: string,
  name: string,
  handle: string,
  passwordHash: string
) {
  const user = await db.user.create({
    data: {
      email,
      name,
      handle,
      passwordHash,
      role: 'USER'
    },
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      role: true
    }
  });

  // Create queue for new user
  await db.queue.create({
    data: {
      userId: user.id
    }
  });

  return user;
}

/**
 * Check if email or handle already exists
 */
export async function checkUserExists(
  db: PrismaClient,
  email: string,
  handle: string
): Promise<{ emailExists: boolean; handleExists: boolean }> {
  const [emailUser, handleUser] = await Promise.all([
    db.user.findUnique({ where: { email }, select: { id: true } }),
    db.user.findUnique({ where: { handle }, select: { id: true } })
  ]);

  return {
    emailExists: !!emailUser,
    handleExists: !!handleUser
  };
}

/**
 * Delete a session (logout)
 */
export async function deleteSession(
  db: PrismaClient,
  sessionId: string
): Promise<void> {
  await db.session.delete({
    where: { id: sessionId }
  });
}

