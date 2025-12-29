/**
 * Common Validation Schemas
 *
 * Shared schemas used across multiple domains.
 */

import { z } from 'zod';

// ============================================================================
// Pagination & Query
// ============================================================================

export const paginationSchema = z.object({
  page: z.string().transform(val => Number.parseInt(val, 10)).pipe(z.number().int().positive()).optional().default('1'),
  limit: z.string().transform(val => Number.parseInt(val, 10)).pipe(z.number().int().positive().max(100)).optional().default('50')
});

export const feedQuerySchema = z.object({
  limit: z.string().transform(val => Number.parseInt(val, 10)).pipe(z.number().int().positive().max(100)).optional().default('50'),
  offset: z.string().transform(val => Number.parseInt(val, 10)).pipe(z.number().int().nonnegative()).optional().default('0'),
  userId: z.string().cuid().optional()
});

// ============================================================================
// Position Updates
// ============================================================================

export const updatePositionSchema = z.object({
  position: z.string().min(1, 'Position is required')
});

// ============================================================================
// API Response Schemas
// ============================================================================

export const apiErrorResponseSchema = z.object({
  error: z.string(),
  message: z.string().optional(),
  status: z.number().int(),
  timestamp: z.string().datetime(),
  code: z.string().optional(),
  messageType: z.string().optional(),
  details: z.record(z.unknown()).optional(),
});

export const successResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
});

// ============================================================================
// Type Exports
// ============================================================================

export type PaginationInput = z.infer<typeof paginationSchema>
export type FeedQueryInput = z.infer<typeof feedQuerySchema>
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>
export type SuccessResponse = z.infer<typeof successResponseSchema>

