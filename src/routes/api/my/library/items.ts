import { json } from '@solidjs/router';

import { notFound, internalServerError, created } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { addToLibrarySchema } from '~/shared/validation/schemas';

interface LibraryItemResponse {
  id: number
  userId: string
  contentId: string
  addedAt: string
  updatedAt: string
  content: {
    id: string
    title: string
    description?: string
    type: string
    url?: string
    createdAt: string
    updatedAt: string
    author?: { id: string; name: string }
    domain?: { id: string; name: string }
  }
}

// Interface for what Prisma returns (with Date objects)
interface LibraryItemWithContent {
  id: number
  userId: string
  contentId: string
  addedAt: Date
  updatedAt: Date
  content: {
    id: string
    title: string
    description?: string | null
    type: string
    url?: string | null
    createdAt: Date
    updatedAt: Date
    author?: { id: string; name: string } | null
    domain?: { id: string; name: string } | null
  }
}

// Helper function to transform Prisma result to response format
function transformLibraryItem(item: LibraryItemWithContent): LibraryItemResponse {
  return {
    ...item,
    addedAt: item.addedAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    content: {
      ...item.content,
      createdAt: item.content.createdAt.toISOString(),
      updatedAt: item.content.updatedAt.toISOString(),
      ...(item.content.description ? { description: item.content.description } : {}),
      ...(item.content.url ? { url: item.content.url } : {}),
      ...(item.content.author ? { author: item.content.author } : {}),
      ...(item.content.domain ? { domain: item.content.domain } : {})
    }
  } as LibraryItemResponse;
}

export const POST: AuthenticatedRouteHandler = async(event) => {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, addToLibrarySchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { contentId } = bodyResult.data;

  // Verify content exists and is not soft-deleted
  const content = await db.content.findUnique({
    where: { id: contentId, deletedAt: null }
  });

  if (!content) {
    return notFound('Content not found');
  }

  // Check if item already exists in library
  const existingItem = await db.libraryItem.findFirst({
    where: {
      userId: user.id,
      contentId: contentId
    }
  });

  let libraryItem: LibraryItemWithContent | null;

  if (existingItem) {
    // Item already in library, just return it
    libraryItem = await db.libraryItem.findUnique({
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

    if (!libraryItem) {
      return internalServerError('Failed to retrieve library item');
    }

    return json(transformLibraryItem(libraryItem), { status: 200 });
  }

  // Create new library item (no status - that's in UserContentStatus table)
  libraryItem = await db.libraryItem.create({
    data: {
      userId: user.id,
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

  return created(transformLibraryItem(libraryItem));
};
