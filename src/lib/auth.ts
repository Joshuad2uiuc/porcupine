import { randomBytes, createHash } from 'crypto';

import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';

import { db } from './db';

import type { Result } from '~/shared/types/utility';

const BCRYPT_SALT_ROUNDS = 12;
const SESSION_DURATION_DAYS = 7;
const PASSWORD_RESET_TOKEN_LENGTH = 32;
const PASSWORD_RESET_EXPIRY_HOURS = 2;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<string> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS);

  const session = await db.session.create({
    data: {
      userId,
      expiresAt
    }
  });

  return session.id;
}

export async function validateSession(sessionId: string): Promise<User | null> {
  if (!sessionId) {return null;}

  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
          role: true,
          createdAt: true,
          deletedAt: true,
          failedLoginAttempts: true,
          lastFailedLoginAt: true,
          lockedUntil: true
          // Explicitly omit passwordHash
        }
      }
    }
  });

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await db.session.delete({ where: { id: sessionId } });
    }
    return null;
  }

  return session.user as User;
}

export async function deleteSession(sessionId: string): Promise<void> {
  // Use deleteMany to avoid throwing P2025 error when session doesn't exist
  // In logout scenarios, it's acceptable if session doesn't exist (already deleted)
  await db.session.deleteMany({ where: { id: sessionId } });
}

export async function cleanupExpiredSessions(): Promise<void> {
  await db.session.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });
}

// Password reset token utilities
export function generatePasswordResetToken(): string {
  return randomBytes(PASSWORD_RESET_TOKEN_LENGTH).toString('hex');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createPasswordResetToken(
  email: string
): Promise<Result<{ token: string; expiresAt: Date }, string>> {
  // Find user by email
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    return { success: false, error: 'User not found' };
  }

  // Generate secure token
  const token = generatePasswordResetToken();
  const hashedToken = hashToken(token);

  // Set expiration to 2 hours from now
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + PASSWORD_RESET_EXPIRY_HOURS);

  // Invalidate existing tokens for this user
  await db.passwordResetToken.updateMany({
    where: {
      userId: user.id,
      usedAt: null,
      expiresAt: { gt: new Date() }
    },
    data: { usedAt: new Date() }
  });

  // Create new password reset token
  await db.passwordResetToken.create({
    data: {
      userId: user.id,
      email,
      tokenHash: hashedToken,
      expiresAt
    }
  });

  return { success: true, data: { token, expiresAt } };
}

export async function validatePasswordResetToken(token: string): Promise<{ userId: string; email: string } | null> {
  const hashedToken = hashToken(token);

  const resetToken = await db.passwordResetToken.findFirst({
    where: {
      tokenHash: hashedToken,
      usedAt: null,
      expiresAt: { gt: new Date() }
    },
    select: {
      userId: true,
      email: true
      // Don't include user relation - we only need userId and email
    }
  });

  if (!resetToken) {
    return null;
  }

  return {
    userId: resetToken.userId,
    email: resetToken.email
  };
}

export async function usePasswordResetToken(token: string): Promise<void> {
  const hashedToken = hashToken(token);

  await db.passwordResetToken.updateMany({
    where: {
      tokenHash: hashedToken,
      usedAt: null
    },
    data: { usedAt: new Date() }
  });
}

export async function cleanupExpiredPasswordResetTokens(): Promise<void> {
  await db.passwordResetToken.deleteMany({
    where: {
      OR: [
        { expiresAt: { lt: new Date() } },
        { usedAt: { not: null } }
      ]
    }
  });
}
