/**
 * Validation Schemas - Central Export
 *
 * All validation schemas are organized by domain and re-exported here.
 * This provides a single import point for both frontend and backend.
 *
 * Usage:
 *
 * Backend:
 * ```ts
 * import { loginSchema } from '~/shared/validation/schemas'
 * const data = await validateRequestBody(request, loginSchema)
 * ```
 *
 * Frontend:
 * ```ts
 * import { loginSchema, type LoginInput } from '~/shared/validation/schemas'
 * const result = loginSchema.safeParse(formData)
 * ```
 */

// Auth
export * from './auth.schemas';

// Content
export * from './content.schemas';

// Posts
export * from './post.schemas';

// Queues
export * from './queue.schemas';

// Library
export * from './library.schemas';

// Lists
export * from './list.schemas';

// Domains
export * from './domain.schemas';

// Users
export * from './user.schemas';

// Common
export * from './common.schemas';

// Canonical API Responses
export * from './api-responses.schemas';
