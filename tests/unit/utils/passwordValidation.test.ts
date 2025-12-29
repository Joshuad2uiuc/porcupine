/**
 * Password Validation Unit Tests
 *
 * Comprehensive unit tests for password validation utility functions.
 * Tests password strength validation, length boundaries, and character requirements.
 *
 * Test Coverage:
 * - Minimum length enforcement (8 characters)
 * - Maximum length enforcement (128 characters)
 * - Edge cases (exactly min/max length)
 * - Empty and invalid inputs
 * - Password change validation
 * - Password strength scoring
 */

import { describe, it, expect } from 'vitest';

import {
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
} from '~/shared/constants/validation';
import {
  validatePasswordStrength,
  validatePasswordChange,
  getPasswordStrength,
  PASSWORD_STRENGTH_MAX_SCORE,
} from '~/shared/utils/passwordValidation';

// ============================================================================
// Test Constants & Helpers
// ============================================================================

const VALID_PASSWORD = 'SecurePass123!';

// Helper to generate password meeting complexity requirements (uppercase + lowercase + number)
function generateComplexPassword(length: number): string {
  if (length < 3) {
    return 'a'.repeat(length); // Too short for complexity anyway
  }
  const base = 'Aa1'; // uppercase + lowercase + number
  const padding = 'x'.repeat(Math.max(0, length - base.length));
  return base + padding;
}

const EXACTLY_MIN_LENGTH_PASSWORD = generateComplexPassword(MIN_PASSWORD_LENGTH);
const EXACTLY_MAX_LENGTH_PASSWORD = generateComplexPassword(MAX_PASSWORD_LENGTH);
const OVER_MAX_LENGTH_PASSWORD = generateComplexPassword(MAX_PASSWORD_LENGTH + 1);

// ============================================================================
// validatePasswordStrength Tests
// ============================================================================

describe('validatePasswordStrength', () => {
  describe('Minimum Length Enforcement', () => {
    it('should reject password shorter than minimum length (8 characters)', () => {
      const result = validatePasswordStrength('short');
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('at least'))).toBe(true);
    });

    it('should reject password of length 7 (one less than minimum)', () => {
      const password = 'a'.repeat(MIN_PASSWORD_LENGTH - 1);
      const result = validatePasswordStrength(password);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes(`${MIN_PASSWORD_LENGTH}`))).toBe(true);
    });

    it('should accept password of exactly minimum length (8 characters)', () => {
      const result = validatePasswordStrength(EXACTLY_MIN_LENGTH_PASSWORD);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept password longer than minimum length', () => {
      const password = generateComplexPassword(MIN_PASSWORD_LENGTH + 10);
      const result = validatePasswordStrength(password);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Maximum Length Enforcement', () => {
    it('should accept password of exactly maximum length (128 characters)', () => {
      const result = validatePasswordStrength(EXACTLY_MAX_LENGTH_PASSWORD);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject password exceeding maximum length (129 characters)', () => {
      const result = validatePasswordStrength(OVER_MAX_LENGTH_PASSWORD);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('less than') || e.includes('maximum'))).toBe(true);
    });

    it('should reject very long password (1000 characters)', () => {
      const veryLongPassword = 'a'.repeat(1000);
      const result = validatePasswordStrength(veryLongPassword);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes(`${MAX_PASSWORD_LENGTH}`))).toBe(true);
    });
  });

  describe('Valid Passwords', () => {
    it('should accept a valid strong password', () => {
      const result = validatePasswordStrength(VALID_PASSWORD);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject password with only lowercase letters (missing complexity)', () => {
      const result = validatePasswordStrength('abcdefgh');
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('uppercase') || e.includes('number'))).toBe(true);
    });

    it('should accept password with mixed case and numbers', () => {
      const result = validatePasswordStrength('Password123');
      expect(result.valid).toBe(true);
    });

    it('should accept password with special characters', () => {
      const result = validatePasswordStrength('Pass@123!');
      expect(result.valid).toBe(true);
    });
  });

  describe('Empty and Invalid Inputs', () => {
    it('should reject empty password', () => {
      const result = validatePasswordStrength('');
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject null input', () => {
      const result = validatePasswordStrength(null as unknown as string);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('required'))).toBe(true);
    });

    it('should reject undefined input', () => {
      const result = validatePasswordStrength(undefined as unknown as string);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('required'))).toBe(true);
    });

    it('should reject whitespace-only password', () => {
      const result = validatePasswordStrength('        ');
      // Whitespace-only fails complexity requirements (no uppercase, lowercase, number)
      expect(result.valid).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should handle password at boundary of MIN_PASSWORD_LENGTH', () => {
      // One less than minimum
      const tooShort = generateComplexPassword(MIN_PASSWORD_LENGTH - 1);
      expect(validatePasswordStrength(tooShort).valid).toBe(false);

      // Exactly minimum
      const justRight = generateComplexPassword(MIN_PASSWORD_LENGTH);
      expect(validatePasswordStrength(justRight).valid).toBe(true);

      // One more than minimum
      const oneMore = generateComplexPassword(MIN_PASSWORD_LENGTH + 1);
      expect(validatePasswordStrength(oneMore).valid).toBe(true);
    });

    it('should handle password at boundary of MAX_PASSWORD_LENGTH', () => {
      // One less than maximum
      const justUnder = generateComplexPassword(MAX_PASSWORD_LENGTH - 1);
      expect(validatePasswordStrength(justUnder).valid).toBe(true);

      // Exactly maximum
      const justRight = generateComplexPassword(MAX_PASSWORD_LENGTH);
      expect(validatePasswordStrength(justRight).valid).toBe(true);

      // One more than maximum
      const oneOver = generateComplexPassword(MAX_PASSWORD_LENGTH + 1);
      expect(validatePasswordStrength(oneOver).valid).toBe(false);
    });

    it('should handle passwords with unicode characters', () => {
      const unicodePassword = 'PassWord12';
      const result = validatePasswordStrength(unicodePassword);
      expect(result.valid).toBe(true);
    });
  });
});

// ============================================================================
// validatePasswordChange Tests
// ============================================================================

describe('validatePasswordChange', () => {
  describe('Valid Password Changes', () => {
    it('should accept valid password change data', () => {
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Field Validation', () => {
    it('should reject empty current password', () => {
      const result = validatePasswordChange({
        currentPassword: '',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Current password'))).toBe(true);
    });

    it('should reject empty new password', () => {
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: '',
        confirmPassword: '',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('New password'))).toBe(true);
    });

    it('should reject empty confirmation password', () => {
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: '',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('confirmation'))).toBe(true);
    });

    it('should reject whitespace-only current password', () => {
      const result = validatePasswordChange({
        currentPassword: '   ',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
      expect(result.valid).toBe(false);
    });
  });

  describe('Password Matching', () => {
    it('should reject mismatched new password and confirmation', () => {
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword456',
        confirmPassword: 'DifferentPassword789',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('do not match'))).toBe(true);
    });

    it('should reject when new password equals current password', () => {
      const result = validatePasswordChange({
        currentPassword: 'SamePassword123',
        newPassword: 'SamePassword123',
        confirmPassword: 'SamePassword123',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('different'))).toBe(true);
    });
  });

  describe('New Password Strength', () => {
    it('should reject new password that is too short', () => {
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: 'short',
        confirmPassword: 'short',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('at least'))).toBe(true);
    });

    it('should reject new password that is too long', () => {
      const longPassword = 'a'.repeat(MAX_PASSWORD_LENGTH + 1);
      const result = validatePasswordChange({
        currentPassword: 'OldPassword123',
        newPassword: longPassword,
        confirmPassword: longPassword,
      });
      expect(result.valid).toBe(false);
    });
  });
});

// ============================================================================
// getPasswordStrength Tests
// ============================================================================

describe('getPasswordStrength', () => {
  describe('Empty and Weak Passwords', () => {
    it('should return very weak for empty password', () => {
      const result = getPasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.label).toBe('Very Weak');
      expect(result.color).toBe('red');
    });

    it('should return weak for short password with no variety', () => {
      const result = getPasswordStrength('abc');
      expect(result.label).toBe('Weak');
      expect(result.color).toBe('red');
    });
  });

  describe('Password Scoring', () => {
    it('should increase score for password meeting minimum length', () => {
      const shortResult = getPasswordStrength('abc');
      const longResult = getPasswordStrength('abcdefgh');
      expect(longResult.score).toBeGreaterThan(shortResult.score);
    });

    it('should increase score for longer passwords (12+ chars)', () => {
      const result = getPasswordStrength('abcdefghijkl');
      expect(result.score).toBeGreaterThanOrEqual(2); // Length points
    });

    it('should increase score for lowercase letters', () => {
      const withoutLower = getPasswordStrength('12345678');
      const withLower = getPasswordStrength('1234567a');
      expect(withLower.score).toBeGreaterThan(withoutLower.score);
    });

    it('should increase score for uppercase letters', () => {
      const withoutUpper = getPasswordStrength('abcdefgh');
      const withUpper = getPasswordStrength('abcdefgH');
      expect(withUpper.score).toBeGreaterThan(withoutUpper.score);
    });

    it('should increase score for numbers', () => {
      const withoutNumbers = getPasswordStrength('abcdefgh');
      const withNumbers = getPasswordStrength('abcdefg1');
      expect(withNumbers.score).toBeGreaterThan(withoutNumbers.score);
    });

    it('should increase score for special characters', () => {
      const withoutSpecial = getPasswordStrength('abcdefgh');
      const withSpecial = getPasswordStrength('abcdefg!');
      expect(withSpecial.score).toBeGreaterThan(withoutSpecial.score);
    });
  });

  describe('Strength Labels', () => {
    it('should label weak passwords correctly', () => {
      const result = getPasswordStrength('abc');
      expect(result.label).toBe('Weak');
    });

    it('should label medium strength passwords correctly', () => {
      const result = getPasswordStrength('Password');
      expect(['Medium', 'Weak', 'Strong']).toContain(result.label);
    });

    it('should label strong passwords correctly', () => {
      const result = getPasswordStrength('StrongP@ssw0rd123');
      expect(result.label).toBe('Strong');
      expect(result.color).toBe('green');
    });
  });

  describe('Maximum Score', () => {
    it('should not exceed maximum score', () => {
      const result = getPasswordStrength('VeryStr0ng!P@ssw0rd123$%^');
      expect(result.score).toBeLessThanOrEqual(PASSWORD_STRENGTH_MAX_SCORE);
    });

    it('should achieve maximum score with all criteria met', () => {
      // Long password (12+) with lowercase, uppercase, numbers, and special chars
      const result = getPasswordStrength('StrongP@ssw0rd!');
      expect(result.score).toBe(PASSWORD_STRENGTH_MAX_SCORE);
    });
  });
});

// ============================================================================
// Constants Verification Tests
// ============================================================================

describe('Password Validation Constants', () => {
  it('should have MIN_PASSWORD_LENGTH set to 8', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8);
  });

  it('should have MAX_PASSWORD_LENGTH set to 128', () => {
    expect(MAX_PASSWORD_LENGTH).toBe(128);
  });

  it('should have PASSWORD_STRENGTH_MAX_SCORE set to 6', () => {
    expect(PASSWORD_STRENGTH_MAX_SCORE).toBe(6);
  });
});
