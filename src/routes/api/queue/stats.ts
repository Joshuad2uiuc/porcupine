import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { RouteHandler } from '~/shared/types/api';

// Response interface
interface QueueStatsResponse {
  itemsInQueue: number
  itemsRead: number
  estimatedReadingTime: number
  posts: number
}

export const GET: RouteHandler = async(event) => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  // Get userId from query parameters
  const url = new URL(event.request.url);
  const userId = url.searchParams.get('userId');

  if (!userId) {
    return json({ error: 'User ID is required' }, { status: 400 });
  }

  // Check if user exists
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true }
  });

  if (!user) {
    return json({ error: 'User not found' }, { status: 404 });
  }

  // Get user's single queue
  const queue = await db.queue.findUnique({
    where: { userId: userId },
    select: { id: true }
  });

  // Get items read (posts with READ action) - independent of queue
  const itemsRead = await db.post.count({
    where: {
      userId: userId,
      actionType: 'READ'
    }
  });

  // Get total posts count - independent of queue
  const posts = await db.post.count({
    where: {
      userId: userId
    }
  });

  // If user has no queue, return stats with queue-related values as zero
  if (!queue) {
    const stats: QueueStatsResponse = {
      itemsInQueue: 0,
      itemsRead: itemsRead,
      estimatedReadingTime: 0,
      posts: posts
    };
    return json(stats);
  }

  // Get queue stats
  const queueItems = await db.queueItem.count({
    where: {
      queueId: queue.id
    }
  });

  // Calculate estimated reading time
  // Get all content in user's queue with reading time and pages
  const queueContents = await db.queueItem.findMany({
    where: {
      queueId: queue.id
    },
    include: {
      content: {
        select: {
          readingTime: true,
          pages: true
        }
      }
    }
  });

  // Calculate total estimated reading time
  let totalReadingTime = 0;

  for (const item of queueContents) {
    if (item.content.readingTime) {
      totalReadingTime += item.content.readingTime;
    } else if (item.content.pages) {
      // Estimate 2 minutes per page if no reading time provided
      totalReadingTime += item.content.pages * 2;
    } else {
      // Default 10 minutes for articles without time/pages
      totalReadingTime += 10;
    }
  }

  const stats: QueueStatsResponse = {
    itemsInQueue: queueItems,
    itemsRead: itemsRead,
    estimatedReadingTime: Math.round(totalReadingTime),
    posts: posts
  };

  return json(stats);
};
