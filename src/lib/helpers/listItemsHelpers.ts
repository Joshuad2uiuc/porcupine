/**
 * List Items Helper Functions
 *
 * This module contains helper functions for list items API route
 * to reduce complexity and improve maintainability.
 */

import type { ApiResponseError } from '~/shared/types/api';

/**
 * Database client interface for list operations
 */
interface DbClient {
  list: {
    findUnique: (args: { where: { id: string } }) => Promise<{ id: string; userId: string } | null>;
  };
  content: {
    findUnique: (args: { where: { id: string; deletedAt?: null } }) => Promise<{ id: string } | null>;
  };
  listItem: {
    findUnique: (
      args: { where: { listId_contentId: { listId: string; contentId: string } } }
    ) => Promise<{ id: number } | null>;
    findFirst: (
      args: { where: { listId: string }; orderBy: { position: string } }
    ) => Promise<{ position: string } | null>;
  };
}

/**
 * Verifies that a list exists and belongs to the user
 */
export async function verifyListOwnership(
  listId: string,
  userId: string,
  db: DbClient
): Promise<ApiResponseError | null> {
  const list = await db.list.findUnique({
    where: { id: listId }
  });

  if (!list || list.userId !== userId) {
    return {
      error: 'List not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
  }

  return null;
}

/**
 * Verifies that content exists and is not soft-deleted
 */
export async function verifyContentExists(
  contentId: string,
  db: DbClient
): Promise<ApiResponseError | null> {
  const content = await db.content.findUnique({
    where: { id: contentId, deletedAt: null }
  });

  if (!content) {
    return {
      error: 'Content not found',
      status: 404,
      timestamp: new Date().toISOString()
    };
  }

  return null;
}

/**
 * Checks if an item already exists in the list
 */
export async function checkItemExists(
  listId: string,
  contentId: string,
  db: DbClient
): Promise<{ exists: boolean; error: ApiResponseError | null }> {
  const existingItem = await db.listItem.findUnique({
    where: {
      listId_contentId: {
        listId,
        contentId
      }
    }
  });

  if (existingItem) {
    return {
      exists: true,
      error: {
        error: 'Item already in list',
        status: 409,
        timestamp: new Date().toISOString()
      }
    };
  }

  return { exists: false, error: null };
}

/**
 * Gets the next position for a new list item
 */
export async function getNextPosition(
  listId: string,
  providedPosition: string | undefined,
  db: DbClient
): Promise<string> {
  // If position is provided, use it
  if (providedPosition != null) {
    return providedPosition;
  }

  // Otherwise, calculate next position
  const lastItem = await db.listItem.findFirst({
    where: { listId },
    orderBy: { position: 'desc' }
  });

  const lastNum = lastItem?.position.match(/\d+/)?.[0] ?? '0';
  return `a${Number.parseInt(lastNum) + 1}`;
}

/**
 * List item with full content relations
 */
interface ListItemWithContent {
  id: number;
  listId: string;
  contentId: string;
  position: string;
  addedAt: Date;
  content: {
    id: string;
    title: string;
    description: string | null;
    type: string;
    url: string | null;
    createdAt: Date;
    publishedDate: Date | null;
    author: { id: string; name: string } | null;
    domain: { id: string; name: string } | null;
  };
}

/**
 * Transforms list item to API response format
 */
export function transformListItemToResponse(item: ListItemWithContent) {
  return {
    id: String(item.id),
    listId: item.listId,
    contentId: item.contentId,
    position: item.position,
    addedAt: item.addedAt.toISOString(),
    content: {
      ...item.content,
      createdAt: item.content.createdAt.toISOString(),
      publishedDate: item.content.publishedDate?.toISOString() ?? null,
      author: item.content.author ? {
        id: item.content.author.id,
        name: item.content.author.name
      } : null,
      domain: item.content.domain ? {
        id: item.content.domain.id,
        name: item.content.domain.name
      } : null
    }
  };
}
