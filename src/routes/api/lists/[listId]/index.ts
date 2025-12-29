import type { User, ListItem, Content, Author, Domain } from '@prisma/client';
import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import type { ApiResponseError, ApiResponseSuccess, ListRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types for list operations
interface UpdateListRequest {
  name?: string;
  visibility?: 'public' | 'private';
  isPublic?: boolean; // Also accept boolean directly from frontend
  description?: string;
}

type ListItemWithContent = ListItem & {
  content: Content & {
    author: Author | null;
    domain: Domain | null;
    firstCatalogUser: User | null;
  };
};

interface ListWithItemsResponse {
  id: string;
  userId: string;
  name: string;
  isPublic: boolean;
  itemCount: number;
  visibility: 'public' | 'private';
  isOwner: boolean;
  createdAt: string;
  items: ListItemWithContent[];
}

export const GET: AuthenticatedRouteHandlerWithParams<ListRouteParams> = async({ params, locals }) => {
  const user = locals.user;

  const list = await db.list.findUnique({
    where: {
      id: params.listId
    },
    include: {
      items: {
        include: {
          content: {
            include: {
              author: true,
              domain: true,
              firstCatalogUser: true
            }
          }
        },
        orderBy: { position: 'asc' }
      }
    }
  });

  if (!list) {
    return json({
      error: 'List not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  // Check if user can access this list
  // If it's not the owner and the list is not public, deny access
  if (user.id !== list.userId && !list.isPublic) {
    return json({
      error: 'List is private',
      status: 403,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 403 });
  }

  // Add itemCount, visibility, and owner status to the response
  const response: ListWithItemsResponse = {
    ...list,
    itemCount: list.items.length,
    visibility: list.isPublic ? 'public' : 'private',
    isOwner: user.id === list.userId,
    createdAt: list.createdAt.toISOString()
  };

  return json({
    data: response,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<ListWithItemsResponse>);
};

export const PUT: AuthenticatedRouteHandlerWithParams<ListRouteParams> = async({ request, params, locals }) => {
  const user = locals.user;

  const requestData: UpdateListRequest = await request.json();
  const { name, visibility, isPublic } = requestData;

  // Verify list exists and belongs to user
  const existingList = await db.list.findUnique({
    where: {
      id: params.listId,
      userId: user.id
    }
  });

  if (!existingList) {
    return json({
      error: 'List not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  const updateData: { name?: string; isPublic?: boolean } = {};
  if (name != null) {updateData.name = name.trim();}
  // Accept either visibility string or isPublic boolean
  if (visibility != null) {
    updateData.isPublic = visibility === 'public';
  } else if (isPublic != null) {
    updateData.isPublic = isPublic;
  }

  const updatedList = await db.list.update({
    where: { id: params.listId },
    data: updateData,
    include: {
      items: {
        include: {
          content: {
            include: {
              author: true,
              domain: true,
              firstCatalogUser: true
            }
          }
        },
        orderBy: { position: 'asc' }
      }
    }
  });

  // Add itemCount and visibility field to the response
  const response: ListWithItemsResponse = {
    ...updatedList,
    itemCount: updatedList.items.length,
    visibility: updatedList.isPublic ? 'public' : 'private',
    isOwner: true, // User is owner since they updated it
    createdAt: updatedList.createdAt.toISOString()
  };

  return json({
    data: response,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<ListWithItemsResponse>);
};

export const DELETE: AuthenticatedRouteHandlerWithParams<ListRouteParams> = async({ params, locals }) => {
  const user = locals.user;

  // Verify list exists and belongs to user
  const existingList = await db.list.findUnique({
    where: {
      id: params.listId,
      userId: user.id
    }
  });

  if (!existingList) {
    return json({
      error: 'List not found',
      status: 404,
      timestamp: new Date().toISOString()
    } as ApiResponseError, { status: 404 });
  }

  await db.list.delete({
    where: { id: params.listId }
  });

  return json({
    success: true,
    status: 200,
    timestamp: new Date().toISOString()
  } as ApiResponseSuccess<{ success: boolean }>);
};
