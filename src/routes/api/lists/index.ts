import type { User, List, ListItem, Content, Author, Domain } from '@prisma/client';
import { json } from '@solidjs/router';

import { unauthorized, created } from '~/lib/apiHelpers';
import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { createListSchema } from '~/shared/validation/schemas';

// Type for list items with content relations
type ListItemWithContent = ListItem & {
  content: Content & {
    author: Author | null;
    domain: Domain | null;
    firstCatalogUser: User | null;
  };
};

// Type for lists with items and content relations
type ListWithItems = List & {
  items: ListItemWithContent[];
};

// Response type with computed fields
type ListResponse = Omit<ListWithItems, 'createdAt' | 'items'> & {
  createdAt: string;
  itemCount: number;
  visibility: 'public' | 'private';
  items: ListItemWithContent[];
};

export async function GET(event: { request: Request; locals: { user?: User } }): Promise<Response> {
  const user = event.locals.user; // ✅ Now directly typed as User

  if (!user) {
    return unauthorized('User not authenticated');
  }

  const lists: ListWithItems[] = await db.list.findMany({
    where: { userId: user.id },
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
    },
    orderBy: { createdAt: 'desc' }
  });

  // Add itemCount and visibility field to each list
  const listsWithItemCount: ListResponse[] = lists.map(list => ({
    ...list,
    createdAt: list.createdAt.toISOString(),
    itemCount: list.items.length,
    visibility: list.isPublic ? 'public' : 'private' as const,
    items: list.items
  }));

  return json(listsWithItemCount);
}

export async function POST(event: { request: Request; locals: { user?: User } }): Promise<Response> {
  const user = event.locals.user; // ✅ Now directly typed as User

  if (!user) {
    return unauthorized('User not authenticated');
  }

  // Validate request body with Zod schema
  const bodyResult = await validateRequestBody(event.request, createListSchema);
  if (!bodyResult.success) {
    return createValidationErrorResponse(bodyResult.error);
  }
  const { name, isPublic } = bodyResult.data;

  const list: ListWithItems = await db.list.create({
    data: {
      userId: user.id,
      name,
      isPublic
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

  // Add itemCount and visibility field to the response
  const response: ListResponse = {
    ...list,
    createdAt: list.createdAt.toISOString(),
    itemCount: list.items.length,
    visibility: list.isPublic ? 'public' : 'private' as const,
    items: list.items
  };

  return created(response);
}
