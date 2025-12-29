import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types
interface UserLibraryItemsParams {
  userId: string
}

interface AddLibraryItemRequest {
  contentId: string
}

interface LibraryItemWithContent {
  id: number
  userId: string
  contentId: string
  addedAt: Date
  updatedAt: Date
  content: {
    id: string
    title: string
    url: string
    description: string | null
    publishedDate: string | null
    author: {
      id: string
      name: string
    } | null
    domain: {
      id: string
      name: string
      url: string
    } | null
  }
}

export const GET: AuthenticatedRouteHandlerWithParams<UserLibraryItemsParams> = async(event) => {
  // Authentication is handled by middleware - user is available in event.locals.user
  // Allow viewing other users' library items (read-only)

  // Fetch library items with content details, excluding soft-deleted content
  const libraryItems = await db.libraryItem.findMany({
    where: {
      userId: event.params.userId,
      content: {
        deletedAt: null // Exclude soft-deleted content
      }
    },
    include: {
      content: {
        include: {
          author: true,
          domain: true
        }
      }
    },
    orderBy: { addedAt: 'desc' }
  });

  return json(libraryItems as LibraryItemWithContent[]);
};

export const POST: AuthenticatedRouteHandlerWithParams<UserLibraryItemsParams> = async(event) => {
  const user = event.locals.user; // ✅ Now directly typed as User

  // For now, only allow users to modify their own library
  if (user.id !== event.params.userId) {
    return json({ error: 'Forbidden' } as ApiResponseError, { status: 403 });
  }

  const body = (await event.request.json()) as AddLibraryItemRequest;
  const { contentId } = body;

  if (!contentId) {
    return json({ error: 'Content ID is required' } as ApiResponseError, { status: 400 });
  }

  // Verify content exists and is not soft-deleted
  const content = await db.content.findUnique({
    where: { id: contentId, deletedAt: null }
  });

  if (!content) {
    return json({ error: 'Content not found' } as ApiResponseError, { status: 404 });
  }

  // Check if item already exists in library
  const existingItem = await db.libraryItem.findFirst({
    where: {
      userId: event.params.userId,
      contentId: contentId
    }
  });

  if (existingItem) {
    // Item already in library, return it
    const item = await db.libraryItem.findUnique({
      where: { id: existingItem.id },
      include: {
        content: {
          include: {
            author: true,
            domain: true
          }
        }
      }
    });

    return json(item as LibraryItemWithContent);
  } else {
    // Create new library item
    const libraryItem = await db.libraryItem.create({
      data: {
        userId: event.params.userId,
        contentId
      },
      include: {
        content: {
          include: {
            author: true,
            domain: true
          }
        }
      }
    });

    return json(libraryItem as LibraryItemWithContent, { status: 201 });
  }
};
