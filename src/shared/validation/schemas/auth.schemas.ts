/**
 * Auth Validation Schemas
 *
 * Shared between frontend and backend for consistent validation.
 * Use these schemas for form validation on the frontend and API validation on the backend.
 */

import { z } from 'zod';

import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, MIN_USERNAME_LENGTH, MAX_USERNAME_LENGTH } from '~/shared/constants/validation';

const MIN_FIELD_LENGTH = 1;
const MAX_NAME_LENGTH = 100;

// ============================================================================
// Base Schemas
// ============================================================================

/**
 * Password schema with complexity requirements for security
 * Requires: min 8 chars, max 128 chars, uppercase, lowercase, and number
 */
export const passwordSchema = z.string()
  .min(MIN_PASSWORD_LENGTH, 'Password must be at least 8 characters')
  .max(MAX_PASSWORD_LENGTH, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/\d/, 'Password must contain at least one number');

// ============================================================================
// Request Schemas
// ============================================================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(MIN_FIELD_LENGTH, 'Password is required')
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema,
  name: z.string().min(MIN_FIELD_LENGTH, 'Name is required').max(MAX_NAME_LENGTH, 'Name too long'),
  handle: z.string()
    .min(MIN_USERNAME_LENGTH, 'Handle must be at least 3 characters')
    .max(MAX_USERNAME_LENGTH, 'Handle too long')
    .regex(/^[\w-]+$/, 'Handle can only contain letters, numbers, underscores, and hyphens')
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address')
});

export const resetPasswordSchema = z.object({
  token: z.string().min(MIN_FIELD_LENGTH, 'Token is required'),
  password: passwordSchema
});

// Schema for reset password request body (token comes from URL param)
export const resetPasswordBodySchema = z.object({
  password: passwordSchema
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(MIN_FIELD_LENGTH, 'Current password is required'),
  newPassword: passwordSchema
});

export const magicLinkSchema = z.object({
  email: z.string().email('Invalid email address')
});

// ============================================================================
// Response Schemas
// ============================================================================

export const authUserResponseSchema = z.object({
  id: z.string().cuid(),
  email: z.string().email(),
  name: z.string(),
  handle: z.string(),
  role: z.enum(['USER', 'MAINTAINER', 'ADMIN']),
  avatar: z.string().url().optional().nullable(),
  createdAt: z.string().datetime().optional(),
});

export const loginResponseSchema = z.object({
  user: authUserResponseSchema
});

export const registerResponseSchema = z.object({
  user: authUserResponseSchema
});

export const forgotPasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  previewUrl: z.string().optional(),
  resetLink: z.string().optional(),
});

export const magicLinkResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  previewUrl: z.string().optional(),
});

// ============================================================================
// Param Schemas
// ============================================================================

export const tokenParamSchema = z.object({
  token: z.string().min(MIN_FIELD_LENGTH, 'Token is required')
});

// ============================================================================
// Type Exports (Inferred from schemas)
// ============================================================================

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type MagicLinkInput = z.infer<typeof magicLinkSchema>

export type AuthUserResponse = z.infer<typeof authUserResponseSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>
export type RegisterResponse = z.infer<typeof registerResponseSchema>
export type ForgotPasswordResponse = z.infer<typeof forgotPasswordResponseSchema>
export type MagicLinkResponse = z.infer<typeof magicLinkResponseSchema>

