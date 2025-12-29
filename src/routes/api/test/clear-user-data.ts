/**
 * Test API route for clearing user test data
 *
 * This route is used by E2E tests to clean up test data
 * after tests complete.
 *
 * WARNING: This route should only be available in test/development environments
 */

import type { APIEvent } from '@solidjs/start/server';

import { db } from '~/lib/db';

export async function DELETE(event: APIEvent): Promise<Response> {
  // Only allow in development/test environments
  if (process.env.NODE_ENV === 'production') {
    return new Response(JSON.stringify({ error: 'Not available in production' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const user = event.locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Delete in correct order to respect foreign key constraints

  // Delete user's posts first
  await db.post.deleteMany({
    where: { userId: user.id },
  });

  // Delete queue items
  await db.queueItem.deleteMany({
    where: { queue: { userId: user.id } },
  });

  // Delete queues
  await db.queue.deleteMany({
    where: { userId: user.id },
  });

  // Delete list items
  await db.listItem.deleteMany({
    where: { list: { userId: user.id } },
  });

  // Delete lists
  await db.list.deleteMany({
    where: { userId: user.id },
  });

  // Delete library items
  await db.libraryItem.deleteMany({
    where: { userId: user.id },
  });

  // Delete user content status (reading progress tracking)
  await db.userContentStatus.deleteMany({
    where: { userId: user.id },
  });

  // Delete follow relationships (both as follower and following)
  await db.follow.deleteMany({
    where: {
      OR: [{ followerId: user.id }, { followingId: user.id }],
    },
  });

  // Note: We don't delete content as it might be shared across users
  // However, in test environments, we should clean up orphaned content
  // that has no library items, posts, or queue items associated with it
  if (process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development') {
    // Find all content IDs associated with this user
    const userContentIds = new Set<string>();

    const libraryItems = await db.libraryItem.findMany({
      where: { userId: user.id },
      select: { contentId: true },
    });
    libraryItems.forEach((item) => userContentIds.add(item.contentId));

    const posts = await db.post.findMany({
      where: { userId: user.id },
      select: { contentId: true },
    });
    posts.forEach((post) => {
      if (post.contentId) userContentIds.add(post.contentId);
    });

    // Delete content that is ONLY associated with this user (orphaned test data)
    for (const contentId of userContentIds) {
      // Check if this content is used by other users
      const otherUsersCount = await db.libraryItem.count({
        where: {
          contentId,
          userId: { not: user.id },
        },
      });

      const otherPostsCount = await db.post.count({
        where: {
          contentId,
          userId: { not: user.id },
        },
      });

      // If no other users have this content, delete it
      if (otherUsersCount === 0 && otherPostsCount === 0) {
        await db.content.delete({
          where: { id: contentId },
        });
      }
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      message: 'User test data cleared',
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
