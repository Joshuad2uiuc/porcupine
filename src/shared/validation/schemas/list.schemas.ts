/**
 * List Validation Schemas
 *
 * Shared between frontend and backend for consistent validation.
 */

import { z } from 'zod';

// ============================================================================
// Request Schemas
// ============================================================================

export const createListSchema = z.object({
  name: z.string().min(1, 'List name is required').max(100, 'List name too long'),
  isPublic: z.boolean().optional().default(false)
});

export const updateListSchema = z.object({
  name: z.string().min(1, 'List name is required').max(100, 'List name too long').optional(),
  isPublic: z.boolean().optional()
});

export const addToListSchema = z.object({
  contentId: z.string().cuid('Invalid content ID'),
  position: z.string().optional()
});

// ============================================================================
// Response Schemas
// ============================================================================

export const listItemResponseSchema = z.object({
  id: z.number().int(),
  listId: z.string().cuid(),
  contentId: z.string().cuid(),
  position: z.string(),
  addedAt: z.string().datetime(),
});

export const listResponseSchema = z.object({
  id: z.string().cuid(),
  userId: z.string().cuid(),
  name: z.string(),
  isPublic: z.boolean(),
  createdAt: z.string().datetime(),
  itemCount: z.number().int(),
});

// ============================================================================
// Param Schemas
// ============================================================================

export const listIdParamSchema = z.object({
  listId: z.string().cuid('Invalid list ID')
});

// ============================================================================
// Type Exports
// ============================================================================

export type CreateListInput = z.infer<typeof createListSchema>
export type UpdateListInput = z.infer<typeof updateListSchema>
export type AddToListInput = z.infer<typeof addToListSchema>

export type ListResponse = z.infer<typeof listResponseSchema>
export type ListItemResponse = z.infer<typeof listItemResponseSchema>

