/**
 * Validation Helper Utilities
 *
 * Helper functions for validating and parsing request data in API routes.
 * These helpers work on the backend (server-side) only.
 * For client-side validation, use client-helpers.ts
 */

import type { ZodType, ZodTypeDef, ZodError } from 'zod';

/**
 * Result type for validation operations
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: ZodError };

/**
 * Formats ZodError into a user-friendly error message
 */
function formatZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

/**
 * Creates a standardized 400 error response for validation failures
 */
export function createValidationErrorResponse(error: ZodError): Response {
  const details = formatZodError(error);
  return new Response(
    JSON.stringify({
      error: details,
      details,
      issues: error.errors,
    }),
    {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Validates request body against a Zod schema
 * Returns a ValidationResult that must be checked before use
 *
 * @example
 * const result = await validateRequestBody(request, loginSchema)
 * if (!result.success) {
 *   return createValidationErrorResponse(result.error);
 * }
 * const data = result.data; // typed as LoginInput
 */
export async function validateRequestBody<T>(
  request: Request,
  schema: ZodType<T, ZodTypeDef, unknown>
): Promise<ValidationResult<T>> {
  const body = await request.json();
  const result = schema.safeParse(body);

  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

/**
 * Validates URL search parameters against a Zod schema
 * Returns a ValidationResult that must be checked before use
 *
 * @example
 * const result = validateSearchParams(request, libraryQuerySchema)
 * if (!result.success) {
 *   return createValidationErrorResponse(result.error);
 * }
 * const params = result.data; // typed and validated
 */
export function validateSearchParams<T>(
  request: Request,
  schema: ZodType<T, ZodTypeDef, unknown>
): ValidationResult<T> {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams);
  const result = schema.safeParse(params);

  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

/**
 * Validates route parameters against a Zod schema
 * Returns a ValidationResult that must be checked before use
 *
 * @example
 * const result = validateParams(params, contentIdParamSchema)
 * if (!result.success) {
 *   return createValidationErrorResponse(result.error);
 * }
 * const { id } = result.data; // id is typed as string (uuid validated)
 */
export function validateParams<T>(
  params: Record<string, unknown>,
  schema: ZodType<T, ZodTypeDef, unknown>
): ValidationResult<T> {
  const result = schema.safeParse(params);

  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

/**
 * Validates API response data (server-side)
 * Ensures your API returns data matching the expected schema
 * Useful for runtime validation of outgoing responses
 *
 * @example
 * const validatedResponse = validateResponse(responseData, contentResponseSchema)
 * return json(validatedResponse)
 */
export function validateResponse<T>(
  data: unknown,
  schema: ZodType<T, ZodTypeDef, unknown>
): T {
  return schema.parse(data);
}

/**
 * Safe parsing that returns result or null
 * Doesn't throw errors, useful for optional validation
 */
export function safeParse<T>(data: unknown, schema: ZodType<T, ZodTypeDef, unknown>): T | null {
  const result = schema.safeParse(data);
  return result.success ? result.data : null;
}
