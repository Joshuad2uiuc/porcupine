/**
 * Password validation utilities
 * Shared between password reset and settings page
 */

import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '../constants/validation';

// Password strength scoring constants
const PASSWORD_STRENGTH_LENGTH_THRESHOLD_SHORT = 8; // Minimum length for basic strength point
const PASSWORD_STRENGTH_LENGTH_THRESHOLD_LONG = 12; // Minimum length for additional strength point
const PASSWORD_STRENGTH_SCORE_WEAK = 2; // Maximum score for weak passwords
const PASSWORD_STRENGTH_SCORE_MEDIUM = 4; // Maximum score for medium passwords
export const PASSWORD_STRENGTH_MAX_SCORE = 6; // Maximum possible password strength score

export interface PasswordValidationResult {
  valid: boolean;
  errors: string[];
}

export interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password: string): PasswordValidationResult => {
  const errors: string[] = [];

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { valid: false, errors };
  }

  // Minimum length requirement
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
  }

  // Maximum length to prevent DoS attacks
  if (password.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Password must be less than ${MAX_PASSWORD_LENGTH} characters long`);
  }

  // Password complexity requirements for security
  const hasLowerCase = /[a-z]/.test(password);
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);

  if (!hasLowerCase) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!hasUpperCase) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!hasNumbers) {
    errors.push('Password must contain at least one number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate password change form data
 */
export const validatePasswordChange = (data: PasswordChangeData): PasswordValidationResult => {
  const errors: string[] = [];

  // Check if all fields are provided
  if (!data.currentPassword.trim()) {
    errors.push('Current password is required');
  }

  if (!data.newPassword.trim()) {
    errors.push('New password is required');
  }

  if (!data.confirmPassword.trim()) {
    errors.push('Password confirmation is required');
  }

  // If any required fields are missing, return early
  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Check if new password and confirmation match
  if (data.newPassword !== data.confirmPassword) {
    errors.push('New password and confirmation do not match');
  }

  // Check if current and new passwords are different
  if (data.currentPassword === data.newPassword) {
    errors.push('New password must be different from current password');
  }

  // Validate new password strength
  const strengthValidation = validatePasswordStrength(data.newPassword);
  if (!strengthValidation.valid) {
    errors.push(...strengthValidation.errors);
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Get password strength indicator
 */
export const getPasswordStrength = (password: string): {
  score: number;
  label: string;
  color: string;
} => {
  if (!password) {
    return { score: 0, label: 'Very Weak', color: 'red' };
  }

  let score = 0;

  // Length scoring
  if (password.length >= PASSWORD_STRENGTH_LENGTH_THRESHOLD_SHORT) {score += 1;}
  if (password.length >= PASSWORD_STRENGTH_LENGTH_THRESHOLD_LONG) {score += 1;}

  // Character variety scoring
  if (/[a-z]/.test(password)) {score += 1;}
  if (/[A-Z]/.test(password)) {score += 1;}
  if (/\d/.test(password)) {score += 1;}
  if (/[!"#$%&'()*+,./:;<=>?@[\\\]^_{|}-]/.test(password)) {score += 1;}

  // Determine label and color
  if (score <= PASSWORD_STRENGTH_SCORE_WEAK) {
    return { score, label: 'Weak', color: 'red' };
  } else if (score <= PASSWORD_STRENGTH_SCORE_MEDIUM) {
    return { score, label: 'Medium', color: 'yellow' };
  } else {
    return { score, label: 'Strong', color: 'green' };
  }
};