/**
 * Client-Side Validation Helpers
 *
 * Isomorphic validation utilities for frontend form validation.
 * These work in the browser and provide the same validation as the backend.
 */

import type { ZodError, ZodSchema } from 'zod';

// ============================================================================
// Validation Result Types
// ============================================================================

export interface ValidationSuccess<T> {
  success: true
  data: T
}

export interface ValidationError {
  success: false
  errors: Array<{
    path: string[]
    message: string
  }>
  formattedErrors: Record<string, string> // For easy form field mapping
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationError

// ============================================================================
// Client Validation Helpers
// ============================================================================

/**
 * Validates form data against a Zod schema (client-side)
 * Returns a result object with success/error state
 *
 * @example
 * const result = validateFormData(formData, loginSchema)
 * if (!result.success) {
 *   setErrors(result.formattedErrors)
 *   return
 * }
 * // Use result.data (typed and validated)
 */
export function validateFormData<T>(
  data: unknown,
  schema: ZodSchema<T>
): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  // Format errors for easy form field mapping
  const formattedErrors: Record<string, string> = {};
  for (const error of result.error.errors) {
    const path = error.path.join('.');
    if (path && typeof path === 'string') {
      Object.assign(formattedErrors, { [path]: error.message });
    }
  }

  return {
    success: false,
    errors: result.error.errors.map(err => ({
      path: err.path.map(String),
      message: err.message,
    })),
    formattedErrors,
  };
}

/**
 * Safe parsing that returns data or null
 * Useful for optional validation or type narrowing
 */
export function safeParse<T>(data: unknown, schema: ZodSchema<T>): T | null {
  const result = schema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Validates partial form data (for incremental validation)
 * Useful for validating individual fields as user types
 */
export function validateField<T>(
  data: unknown,
  schema: ZodSchema<T>,
  field: string
): { valid: boolean; error?: string } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { valid: true };
  }

  // Find error for specific field
  const fieldError = result.error.errors.find(err =>
    err.path.join('.') === field
  );

  return {
    valid: false,
    error: fieldError?.message,
  };
}

/**
 * Validates API response data (client-side)
 * Ensures the API returned data matching expected schema
 *
 * @example
 * const response = await fetch('/api/content')
 * const data = await response.json()
 * const validated = validateResponse(data, contentResponseSchema)
 * // validated.data is typed and guaranteed to match schema
 */
export function validateResponse<T>(
  data: unknown,
  schema: ZodSchema<T>
): ValidationResult<T> {
  return validateFormData(data, schema);
}

// ============================================================================
// Form Integration Helpers
// ============================================================================

/**
 * Creates a validation function for form libraries
 * Compatible with react-hook-form, formik, etc.
 *
 * @example
 * import { zodResolver } from '@hookform/resolvers/zod'
 *
 * const form = useForm({
 *   resolver: zodResolver(loginSchema)
 * })
 */
export function createFormValidator<T>(schema: ZodSchema<T>) {
  return (data: unknown) => {
    const result = validateFormData(data, schema);

    if (result.success) {
      return { values: result.data, errors: {} };
    }

    return { values: {}, errors: result.formattedErrors };
  };
}

// ============================================================================
// Async Validation (for API calls during validation)
// ============================================================================

/**
 * Async validation wrapper
 * Useful for validations that require API calls (e.g., check if username exists)
 */
export async function validateFormDataAsync<T>(
  data: unknown,
  schema: ZodSchema<T>
): Promise<ValidationResult<T>> {
  return validateFormData(data, schema);
}

// ============================================================================
// Error Formatting
// ============================================================================

/**
 * Formats Zod errors into a user-friendly list
 */
export function formatValidationErrors(error: ZodError): string[] {
  return error.errors.map(err =>
    err.path.length > 0 ?
      `${err.path.join('.')}: ${err.message}` :
      err.message
  );
}

/**
 * Formats Zod errors into a single string
 */
export function formatValidationErrorString(error: ZodError): string {
  return formatValidationErrors(error).join('; ');
}

/**
 * Gets error message for a specific field
 */
export function getFieldError(error: ZodError, field: string): string | undefined {
  const fieldError = error.errors.find(err => err.path.join('.') === field);
  return fieldError?.message;
}

