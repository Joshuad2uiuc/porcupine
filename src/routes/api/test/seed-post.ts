/**
 * Test API route for seeding content posts
 *
 * This route is used by E2E tests to quickly create posts for content
 * without going through the full content creation flow.
 *
 * WARNING: This route should only be available in test/development environments
 */

import type { APIEvent } from '@solidjs/start/server';

import { db } from '~/lib/db';

export async function POST(event: APIEvent): Promise<Response> {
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

  const body = await event.request.json();
  const { contentId, actionType = 'READ' } = body;

  if (!contentId) {
    return new Response(JSON.stringify({ error: 'Content ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Verify content exists
  const content = await db.content.findUnique({
    where: { id: contentId },
  });

  if (!content) {
    return new Response(JSON.stringify({ error: 'Content not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Create post
  // Note: Post model only has userId, contentId, actionType (no text field)
  const post = await db.post.create({
    data: {
      userId: user.id,
      contentId,
      actionType: actionType.toUpperCase(),
    },
    include: {
      content: {
        include: {
          author: true,
        },
      },
    },
  });

  return new Response(
    JSON.stringify({
      success: true,
      post: {
        id: post.id,
        contentId: post.contentId,
        actionType: post.actionType,
        content: {
          id: post.content.id,
          title: post.content.title,
          type: post.content.type,
        },
      },
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
