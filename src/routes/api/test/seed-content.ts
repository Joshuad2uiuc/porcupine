/**
 * Test API route for seeding content data
 *
 * This route is used by E2E tests to quickly create content
 * without going through the full metadata extraction process.
 *
 * WARNING: This route should only be available in test/development environments
 */

import type { ContentType } from '@prisma/client';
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
  const { title, author, type = 'BOOK', url, description, pages } = body;

  if (!title) {
    return new Response(JSON.stringify({ error: 'Title is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Create content with optional author
  // Note: Content model doesn't have ISBN field - it's extracted metadata only
  const contentData: {
    title: string;
    type: ContentType;
    url?: string;
    description?: string;
    pages?: number;
    author?: { connectOrCreate: { where: { name: string }; create: { name: string } } };
  } = {
    title,
    type: type.toUpperCase() as ContentType,
    description,
  };

  // Only include url if it's a valid string (not undefined)
  if (url && typeof url === 'string') {
    contentData.url = url;
  }

  // Only include pages if provided
  if (pages && typeof pages === 'number') {
    contentData.pages = pages;
  }

  if (author) {
    // Use connectOrCreate to handle unique constraint on author name
    contentData.author = {
      connectOrCreate: {
        where: { name: author },
        create: { name: author },
      },
    };
  }

  const content = await db.content.create({
    data: contentData,
    include: { author: true },
  });

  return new Response(
    JSON.stringify({
      success: true,
      content: {
        id: content.id,
        title: content.title,
        type: content.type,
        url: content.url,
        description: content.description,
        pages: content.pages,
        author: content.author,
      },
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
