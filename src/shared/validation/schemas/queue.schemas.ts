/**
 * Queue Validation Schemas
 *
 * Shared between frontend and backend for consistent validation.
 * NOTE: Queue CRUD operations removed - only queue item operations remain.
 * Each user has ONE queue, managed automatically by the system.
 */

import { z } from 'zod';

// ============================================================================
// Queue Item Operations (Adding, Removing, Reordering)
// ============================================================================

export const addToQueueSchema = z.object({
  contentId: z.string().cuid('Invalid content ID'),
  position: z.string().optional()
});

export const removeFromQueueSchema = z.object({
  contentId: z.string().cuid('Invalid content ID')
});

export const moveQueueItemSchema = z.object({
  contentId: z.string().cuid('Invalid content ID'),
  direction: z.enum(['up', 'down'])
});

// ============================================================================
// Response Schemas
// ============================================================================

export const queueItemResponseSchema = z.object({
  id: z.number().int(),
  queueId: z.string().cuid(),
  contentId: z.string().cuid(),
  userId: z.string().cuid(),
  position: z.string(),
  addedAt: z.string().datetime(),
});

export const queueResponseSchema = z.object({
  id: z.string().cuid(),
  userId: z.string().cuid(),
  createdAt: z.string().datetime(),
  itemCount: z.number().int(),
});

// Comprehensive queue detail response schema with full relations
export const queueDetailResponseSchema = z.object({
  id: z.string().cuid(),
  userId: z.string().cuid(),
  createdAt: z.string().datetime(),
  user: z.object({
    id: z.string().cuid(),
    handle: z.string(),
    displayName: z.string(),
  }),
  items: z.array(z.object({
    id: z.number().int(),
    queueId: z.string().cuid(),
    contentId: z.string().cuid(),
    userId: z.string().cuid(),
    position: z.string(),
    addedAt: z.string().datetime(),
    content: z.object({
      id: z.string().cuid(),
      title: z.string(),
      description: z.string().optional(),
      type: z.string(),
      url: z.string().optional(),
      coverImage: z.string().optional(),
      publishedDate: z.string().datetime().optional(),
      readingTime: z.number().optional(),
      createdAt: z.string().datetime(),
      updatedAt: z.string().datetime(),
      author: z.object({
        id: z.string().cuid(),
        name: z.string(),
      }).optional(),
      domain: z.object({
        id: z.string().cuid(),
        name: z.string(),
      }).optional(),
      firstCatalogUser: z.object({
        id: z.string().cuid(),
        name: z.string(),
        handle: z.string(),
      }).optional(),
    }),
  })),
  itemCount: z.number().int(),
  isOwner: z.boolean(),
});

// ============================================================================
// Param Schemas
// ============================================================================

export const queueIdParamSchema = z.object({
  id: z.string().cuid('Invalid queue ID')
});

// ============================================================================
// Type Exports
// ============================================================================

export type AddToQueueInput = z.infer<typeof addToQueueSchema>
export type RemoveFromQueueInput = z.infer<typeof removeFromQueueSchema>
export type MoveQueueItemInput = z.infer<typeof moveQueueItemSchema>

export type QueueResponse = z.infer<typeof queueResponseSchema>
export type QueueItemResponse = z.infer<typeof queueItemResponseSchema>
export type QueueDetailResponse = z.infer<typeof queueDetailResponseSchema>

