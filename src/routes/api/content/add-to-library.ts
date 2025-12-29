/**
 * Add Content to Library Endpoint
 *
 * Adds an existing content item to the user's library and optionally
 * to a reading list. Used during bulk imports when the content already
 * exists in the database but not in the user's library.
 */

import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';
import { z } from 'zod';

import { badRequest, notFound } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';

// Constants
const DEFAULT_LIST_NAME = 'Libib';
const POSITION_PREFIX = 'a';

// Validation schema
const addToLibrarySchema = z.object({
  contentId: z.string().min(1, 'Content ID is required'),
  listName: z.string().optional().default(DEFAULT_LIST_NAME),
});

interface AddToLibraryResponse {
  success: boolean;
  alreadyInLibrary: boolean;
  content: {
    id: string;
    title: string;
    isbn: string | null;
    coverImage: string | null;
  };
}

/**
 * Find or create the reading list, return list ID
 */
async function findOrCreateList(listName: string, userId: string): Promise<string> {
  const existingList = await db.list.findFirst({
    where: {
      name: listName,
      userId: userId,
    },
  });

  if (existingList) {
    return existingList.id;
  }

  const newList = await db.list.create({
    data: {
      userId: userId,
      name: listName,
      isPublic: false,
    },
  });

  return newList.id;
}

/**
 * Add content to a reading list if not already present
 */
async function addToList(contentId: string, listId: string): Promise<void> {
  // Check if already in list
  const existingItem = await db.listItem.findFirst({
    where: {
      listId,
      contentId,
    },
  });

  if (existingItem) {
    return;
  }

  // Get current item count for position
  const itemCount = await db.listItem.count({
    where: { listId },
  });

  await db.listItem.create({
    data: {
      listId,
      contentId,
      position: `${POSITION_PREFIX}${itemCount + 1}`,
    },
  });
}

/**
 * POST /api/content/add-to-library
 *
 * Add an existing content item to the user's library
 */
export async function POST(event: APIEvent): Promise<Response> {
  // Authenticate user
  const authResult = requireAuth(event);
  if (authResult instanceof Response) {
    return authResult;
  }
  const { user } = authResult;

  // Parse and validate request body
  const body = await event.request.json();

  const parseResult = addToLibrarySchema.safeParse(body);
  if (!parseResult.success) {
    return badRequest('Validation failed', {
      errors: parseResult.error.errors,
    });
  }

  const { contentId, listName } = parseResult.data;

  // Verify content exists
  const content = await db.content.findUnique({
    where: { id: contentId },
    select: {
      id: true,
      title: true,
      isbn: true,
      coverImage: true,
    },
  });

  if (!content) {
    return notFound('Content not found');
  }

  // Check if already in library
  const existingLibraryItem = await db.libraryItem.findUnique({
    where: {
      userId_contentId: {
        userId: user.id,
        contentId: content.id,
      },
    },
  });

  const alreadyInLibrary = Boolean(existingLibraryItem);

  // Add to library if not already present
  if (!alreadyInLibrary) {
    await db.libraryItem.create({
      data: {
        userId: user.id,
        contentId: content.id,
      },
    });
  }

  // Add to reading list
  const listId = await findOrCreateList(listName, user.id);
  await addToList(content.id, listId);

  const response: AddToLibraryResponse = {
    success: true,
    alreadyInLibrary,
    content,
  };

  return json(response);
}
