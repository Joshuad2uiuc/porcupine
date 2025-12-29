
/**
 * Auth Validation Schema Tests
 *
 * Comprehensive unit tests for authentication validation schemas.
 * Tests both success and failure cases with detailed error message validation.
 */

import { describe, it, expect } from 'vitest';

import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  resetPasswordBodySchema,
  changePasswordSchema,
  magicLinkSchema,
  authUserResponseSchema,
  loginResponseSchema,
} from '~/shared/validation/schemas/auth.schemas';

// Test constants
const MAX_PASSWORD_LENGTH_PLUS_ONE = 101;
const PASSWORD_LENGTH_31 = 31;
const TEST_EMAIL = 'user@example.com';

// ============================================================================
// loginSchema Tests
// ============================================================================

describe('loginSchema', () => {
  it('should validate correct login data', () => {
    const validData = {
      email: TEST_EMAIL,
      password: 'SecurePassword123'
    };

    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject invalid email format', () => {
    const invalidData = {
      email: 'not-an-email',
      password: 'SecurePassword123'
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid email address');
      expect(result.error.errors[0]!.path).toEqual(['email']);
    }
  });

  it('should reject missing email', () => {
    const invalidData = {
      password: 'SecurePassword123'
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });

  it('should reject missing password', () => {
    const invalidData = {
      email: TEST_EMAIL
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });

  it('should reject empty password', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: ''
    };

    const result = loginSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Password is required');
      expect(result.error.errors[0]!.path).toEqual(['password']);
    }
  });
});

// ============================================================================
// registerSchema Tests
// ============================================================================

describe('registerSchema', () => {
  it('should validate correct registration data', () => {
    const validData = {
      email: 'newuser@example.com',
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'johndoe'
    };

    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject invalid email format', () => {
    const invalidData = {
      email: 'invalid.email',
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'johndoe'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid email address');
      expect(result.error.errors[0]!.path).toEqual(['email']);
    }
  });

  it('should reject password shorter than 8 characters', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'short',
      name: 'John Doe',
      handle: 'johndoe'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Password must be at least 8 characters');
      expect(result.error.errors[0]!.path).toEqual(['password']);
    }
  });

  it('should reject handle shorter than 3 characters', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'ab'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Handle must be at least 3 characters');
      expect(result.error.errors[0]!.path).toEqual(['handle']);
    }
  });

  it('should reject handle with special characters', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'john@doe!'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Handle can only contain letters, numbers, underscores, and hyphens');
      expect(result.error.errors[0]!.path).toEqual(['handle']);
    }
  });

  it('should accept handle with underscores and hyphens', () => {
    const validData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'john_doe-123'
    };

    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject handle longer than 30 characters', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: 'John Doe',
      handle: 'a'.repeat(PASSWORD_LENGTH_31)
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Handle too long');
      expect(result.error.errors[0]!.path).toEqual(['handle']);
    }
  });

  it('should reject missing name', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: '',
      handle: 'johndoe'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Name is required');
      expect(result.error.errors[0]!.path).toEqual(['name']);
    }
  });

  it('should reject name longer than 100 characters', () => {
    const invalidData = {
      email: TEST_EMAIL,
      password: 'SecurePass123',
      name: 'a'.repeat(MAX_PASSWORD_LENGTH_PLUS_ONE),
      handle: 'johndoe'
    };

    const result = registerSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Name too long');
      expect(result.error.errors[0]!.path).toEqual(['name']);
    }
  });
});

// ============================================================================
// forgotPasswordSchema Tests
// ============================================================================

describe('forgotPasswordSchema', () => {
  it('should validate correct forgot password data', () => {
    const validData = {
      email: TEST_EMAIL
    };

    const result = forgotPasswordSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject invalid email format', () => {
    const invalidData = {
      email: 'not-an-email'
    };

    const result = forgotPasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid email address');
      expect(result.error.errors[0]!.path).toEqual(['email']);
    }
  });
});

// ============================================================================
// resetPasswordSchema Tests
// ============================================================================

describe('resetPasswordSchema', () => {
  it('should validate correct reset password data', () => {
    const validData = {
      token: 'valid-reset-token-123',
      password: 'NewSecurePass123'
    };

    const result = resetPasswordSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject missing token', () => {
    const invalidData = {
      token: '',
      password: 'NewSecurePass123'
    };

    const result = resetPasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Token is required');
      expect(result.error.errors[0]!.path).toEqual(['token']);
    }
  });

  it('should reject password shorter than 8 characters', () => {
    const invalidData = {
      token: 'valid-reset-token-123',
      password: 'short'
    };

    const result = resetPasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Password must be at least 8 characters');
      expect(result.error.errors[0]!.path).toEqual(['password']);
    }
  });
});

// ============================================================================
// resetPasswordBodySchema Tests
// ============================================================================

describe('resetPasswordBodySchema', () => {
  it('should validate correct reset password body data', () => {
    const validData = {
      password: 'NewSecurePass123' // Must have uppercase, lowercase, and number
    };

    const result = resetPasswordBodySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject password shorter than 8 characters', () => {
    const invalidData = {
      password: 'short'
    };

    const result = resetPasswordBodySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Password must be at least 8 characters');
      expect(result.error.errors[0]!.path).toEqual(['password']);
    }
  });
});

// ============================================================================
// changePasswordSchema Tests
// ============================================================================

describe('changePasswordSchema', () => {
  it('should validate correct change password data', () => {
    const validData = {
      currentPassword: 'OldPassword123', // Must meet complexity requirements
      newPassword: 'NewPassword456'
    };

    const result = changePasswordSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject missing current password', () => {
    const invalidData = {
      currentPassword: '',
      newPassword: 'NewPassword456'
    };

    const result = changePasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Current password is required');
      expect(result.error.errors[0]!.path).toEqual(['currentPassword']);
    }
  });

  it('should reject new password shorter than 8 characters', () => {
    const invalidData = {
      currentPassword: 'OldPassword123',
      newPassword: 'short'
    };

    const result = changePasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      // Now uses passwordSchema which has generic message
      expect(result.error.errors[0]!.message).toBe('Password must be at least 8 characters');
      expect(result.error.errors[0]!.path).toEqual(['newPassword']);
    }
  });

  it('should reject when both passwords are missing', () => {
    const invalidData = {};

    const result = changePasswordSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================================
// magicLinkSchema Tests
// ============================================================================

describe('magicLinkSchema', () => {
  it('should validate correct magic link data', () => {
    const validData = {
      email: TEST_EMAIL
    };

    const result = magicLinkSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject invalid email format', () => {
    const invalidData = {
      email: 'not-an-email'
    };

    const result = magicLinkSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid email address');
      expect(result.error.errors[0]!.path).toEqual(['email']);
    }
  });
});

// ============================================================================
// authUserResponseSchema Tests
// ============================================================================

describe('authUserResponseSchema', () => {
  it('should validate correct auth user response', () => {
    const validData = {
      id: 'clxxx1234567890abc',
      email: TEST_EMAIL,
      name: 'John Doe',
      handle: 'johndoe',
      role: 'USER' as const,
      avatar: null,
    };

    const result = authUserResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe(validData.id);
      expect(result.data.email).toBe(validData.email);
      expect(result.data.role).toBe('USER');
    }
  });

  it('should validate with optional avatar URL', () => {
    const validData = {
      id: 'clxxx1234567890abc',
      email: TEST_EMAIL,
      name: 'John Doe',
      handle: 'johndoe',
      role: 'ADMIN' as const,
      avatar: 'https://example.com/avatar.jpg',
      createdAt: '2024-01-01T00:00:00.000Z'
    };

    const result = authUserResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.avatar).toBe('https://example.com/avatar.jpg');
    }
  });

  it('should reject invalid role', () => {
    const invalidData = {
      id: 'clxxx1234567890abc',
      email: TEST_EMAIL,
      name: 'John Doe',
      handle: 'johndoe',
      role: 'SUPERUSER',
      avatar: null,
    };

    const result = authUserResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      id: 'invalid-id',
      email: TEST_EMAIL,
      name: 'John Doe',
      handle: 'johndoe',
      role: 'USER',
      avatar: null,
    };

    const result = authUserResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// loginResponseSchema Tests
// ============================================================================

describe('loginResponseSchema', () => {
  it('should validate correct login response', () => {
    const validData = {
      user: {
        id: 'clxxx1234567890abc',
        email: TEST_EMAIL,
        name: 'John Doe',
        handle: 'johndoe',
        role: 'USER' as const,
        avatar: null,
      }
    };

    const result = loginResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.user.email).toBe(TEST_EMAIL);
    }
  });

  it('should reject missing user object', () => {
    const invalidData = {};

    const result = loginResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
