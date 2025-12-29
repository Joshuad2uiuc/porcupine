/**
 * Test API route for seeding library items
 *
 * This route is used by E2E tests to quickly add content to user's library
 * without going through the UI workflow.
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
  const { contentId } = body;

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

  // Check if library item already exists
  const existingItem = await db.libraryItem.findFirst({
    where: {
      userId: user.id,
      contentId,
    },
  });

  if (existingItem) {
    // Return existing item
    return new Response(
      JSON.stringify({
        success: true,
        libraryItem: {
          id: existingItem.id,
          contentId: existingItem.contentId,
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // Create new library item
  // Note: LibraryItem model only has userId and contentId (no status/notes/rating)
  const libraryItem = await db.libraryItem.create({
    data: {
      userId: user.id,
      contentId,
    },
  });

  return new Response(
    JSON.stringify({
      success: true,
      libraryItem: {
        id: libraryItem.id,
        contentId: libraryItem.contentId,
      },
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
