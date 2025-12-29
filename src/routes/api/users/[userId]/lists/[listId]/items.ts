import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { ApiResponseError, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types
interface UserListItemsParams {
  userId: string
  listId: string
}

interface AddListItemRequest {
  contentId: string
  position?: string
}

interface ListItemWithContent {
  id: string
  listId: string
  contentId: string
  userId: string
  position: string
  addedAt: Date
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

export const GET: AuthenticatedRouteHandlerWithParams<UserListItemsParams> = async(event) => {
  const { params } = event;

  // Try to get authenticated user, but allow unauthenticated access for public lists
  const user = event.locals.user; // ✅ Now directly typed as User

  // Verify list exists and belongs to user
  const list = await db.list.findUnique({
    where: { id: params.listId }
  });

  if (!list || list.userId !== params.userId) {
    return json({ error: 'List not found' } as ApiResponseError, { status: 404 });
  }

  // Check if user can access this list
  // If not authenticated and list is not public, deny access
  // If authenticated but not owner and list is not public, deny access
  if (!list.isPublic && user.id !== list.userId) {
    return json({ error: 'List is private' } as ApiResponseError, { status: 403 });
  }

  // Fetch list items with content details
  const listItems = await db.listItem.findMany({
    where: { listId: params.listId },
    include: {
      content: {
        include: {
          author: true,
          domain: true
        }
      }
    },
    orderBy: { position: 'asc' }
  });

  return json(listItems as unknown as ListItemWithContent[]);
};

export const POST: AuthenticatedRouteHandlerWithParams<UserListItemsParams> = async(event) => {
  const { request, params } = event;

  const user = event.locals.user; // ✅ Now directly typed as User

  // For now, only allow users to modify their own list items
  if (user.id !== params.userId) {
    return json({ error: 'Forbidden' } as ApiResponseError, { status: 403 });
  }

  const body = await request.json() as AddListItemRequest;
  const { contentId, position } = body;

  if (!contentId) {
    return json({ error: 'Content ID is required' } as ApiResponseError, { status: 400 });
  }

  // Verify list exists and belongs to user
  const list = await db.list.findUnique({
    where: { id: params.listId }
  });

  if (!list || list.userId !== params.userId) {
    return json({ error: 'List not found' } as ApiResponseError, { status: 404 });
  }

  // Verify content exists
  const content = await db.content.findUnique({
    where: { id: contentId }
  });

  if (!content) {
    return json({ error: 'Content not found' } as ApiResponseError, { status: 404 });
  }

  // Check if item already exists in list
  const existingItem = await db.listItem.findUnique({
    where: {
      listId_contentId: {
        listId: params.listId,
        contentId: contentId
      }
    }
  });

  if (existingItem) {
    return json({ error: 'Item already in list' } as ApiResponseError, { status: 409 });
  }

  // Get next position if not provided
  let nextPosition = position;
  if (nextPosition == null) {
    const lastItem = await db.listItem.findFirst({
      where: { listId: params.listId },
      orderBy: { position: 'desc' }
    });
    const itemPosition = lastItem?.position;
    const lastNum = itemPosition?.match(/\d+/)?.[0] ?? '0';
    nextPosition = `a${Number.parseInt(lastNum) + 1}`;
  }

  // Create list item
  const listItem = await db.listItem.create({
    data: {
      listId: params.listId,
      contentId,
      position: nextPosition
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

  return json(listItem as unknown as ListItemWithContent, { status: 201 });
};
