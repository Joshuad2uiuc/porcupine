/**
 * Queue Helper Utilities
 *
 * Shared helpers for queue resolution and operations in API routes.
 * Reduces code duplication across queue-related endpoints.
 */

import type { PrismaClient } from '@prisma/client';
import { json } from '@solidjs/router';

/**
 * Resolved queue result containing the queue ID and user ID.
 */
export interface ResolvedQueue {
  id: string;
  userId: string;
}

/**
 * Result type for queue resolution.
 * Either returns the resolved queue or an error response.
 */
export type QueueResolutionResult =
  | { success: true; queue: ResolvedQueue }
  | { success: false; response: Response };

/**
 * Resolve a queue by ID or fallback to user's default queue.
 *
 * This helper consolidates the common pattern of:
 * 1. If queue ID is provided, validate it exists and belongs to user
 * 2. If no queue ID, get user's default queue
 * 3. Return appropriate error responses for not found or forbidden
 *
 * @param db - Prisma client instance
 * @param queueId - Optional queue ID from route params
 * @param userId - Authenticated user's ID
 * @returns Result object with queue or error response
 *
 * @example
 * ```typescript
 * const result = await resolveQueueForUser(db, event.params?.id, user.id);
 * if (!result.success) {
 *   return result.response;
 * }
 * const { queue } = result;
 * // Use queue.id for operations
 * ```
 */
export async function resolveQueueForUser(
  db: PrismaClient,
  queueId: string | undefined,
  userId: string
): Promise<QueueResolutionResult> {
  if (queueId) {
    // Queue ID provided - validate it exists and belongs to user
    const queue = await db.queue.findUnique({
      where: { id: queueId },
      select: { id: true, userId: true }
    });

    if (!queue) {
      return {
        success: false,
        response: json({ error: 'Queue not found' }, { status: 404 })
      };
    }

    if (queue.userId !== userId) {
      return {
        success: false,
        response: json({ error: 'Forbidden' }, { status: 403 })
      };
    }

    return { success: true, queue };
  }

  // No queue ID - get user's default queue
  const queue = await db.queue.findUnique({
    where: { userId },
    select: { id: true, userId: true }
  });

  if (!queue) {
    return {
      success: false,
      response: json({ error: 'Queue not found' }, { status: 404 })
    };
  }

  return { success: true, queue };
}

/**
 * Calculate the next position for a new queue item.
 *
 * Positions follow the pattern 'a1', 'a2', 'a3', etc.
 * This helper finds the max numeric value and increments.
 *
 * @param db - Prisma client instance
 * @param queueId - Queue ID to calculate position for
 * @returns Next available position string
 */
export async function getNextQueuePosition(
  db: PrismaClient,
  queueId: string
): Promise<string> {
  const allItems = await db.queueItem.findMany({
    where: { queueId },
    select: { position: true }
  });

  if (allItems.length === 0) {
    return 'a1';
  }

  // Extract numeric values and find the max
  const maxNum = Math.max(
    ...allItems.map(item => {
      const match = item.position.match(/\d+/);
      return match ? Number.parseInt(match[0]) : 0;
    })
  );

  return `a${maxNum + 1}`;
}
