/**
 * Response Transformers
 *
 * Helper functions to transform Prisma query results into canonical API response shapes.
 * These ensure all API routes return consistent, type-safe responses.
 *
 * USAGE:
 * ```typescript
 * import { transformToContentStandard, transformToQueueItemWithContent } from '~/lib/helpers/responseTransformers';
 *
 * // In API route
 * const prismaResult = await db.queueItem.findMany({ include: { content: true, ... }});
 * const items = prismaResult.map(transformToQueueItemWithContent);
 * return Response.json({ items });
 * ```
 *
 * CONVENTIONS:
 * - All dates are converted to ISO 8601 strings
 * - Nulls are preserved (not converted to undefined)
 * - IDs are always strings
 * - Content type remains UPPERCASE (matches Prisma enum)
 */

import type {
  Content,
  Author,
  Domain,
  User,
  QueueItem,
  ListItem,
  LibraryItem,
  UserContentStatus,
  Post,
} from '@prisma/client';

import type {
  ContentStandard,
  ContentFull,
  QueueItemWithContent,
  ListItemWithContent,
  LibraryItemWithContent,
  UserContentStatusWithContent,
  PostWithContent,
  ApiAuthor,
  ApiDomain,
  ApiUserBrief,
  ApiUser,
} from '~/shared/validation/schemas/api-responses.schemas';

// ============================================================================
// DATE HELPERS
// ============================================================================

/**
 * Convert Date to ISO string, handling null.
 */
function toISOString(date: Date | null | undefined): string | null {
  if (!date) {
    return null;
  }
  return date.toISOString();
}

/**
 * Convert Date to ISO string, throwing if null (for required fields).
 */
function toISOStringRequired(date: Date): string {
  return date.toISOString();
}

// ============================================================================
// ENTITY TRANSFORMERS
// ============================================================================

/**
 * Transform Prisma Author to response format.
 */
export function transformAuthor(author: Author | null | undefined): ApiAuthor | null {
  if (!author) {
    return null;
  }
  return {
    id: author.id,
    name: author.name,
  };
}

/**
 * Transform Prisma Domain to response format.
 */
export function transformDomain(domain: Domain | null | undefined): ApiDomain | null {
  if (!domain) {
    return null;
  }
  return {
    id: domain.id,
    name: domain.name,
  };
}

/**
 * Transform Prisma User to brief response format.
 */
export function transformUserBrief(user: User | null | undefined): ApiUserBrief | null {
  if (!user) {
    return null;
  }
  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
  };
}

/**
 * Transform Prisma User to full response format.
 * Note: Prisma User model doesn't have avatarUrl/bio fields directly,
 * these would come from a related Profile model if it exists.
 */
export function transformUser(user: User | null | undefined): ApiUser | null {
  if (!user) {
    return null;
  }
  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
    avatarUrl: null, // User model doesn't have this field
    bio: null, // User model doesn't have this field
  };
}

// ============================================================================
// CONTENT TRANSFORMERS
// ============================================================================

/**
 * Prisma Content with optional relations.
 * This type represents what we typically get from Prisma queries.
 */
type ContentWithRelations = Content & {
  author?: Author | null;
  domain?: Domain | null;
  firstCatalogUser?: User | null;
};

/**
 * Transform Prisma Content to standard response format.
 * Includes author, domain, and common fields.
 */
export function transformToContentStandard(content: ContentWithRelations): ContentStandard {
  return {
    id: content.id,
    title: content.title,
    type: content.type,
    description: content.description,
    url: content.url,
    coverImage: content.coverImage,
    author: transformAuthor(content.author),
    domain: transformDomain(content.domain),
    readingTime: content.readingTime,
    createdAt: toISOStringRequired(content.createdAt),
    updatedAt: toISOStringRequired(content.updatedAt),
  };
}

/**
 * Transform Prisma Content to full response format.
 * Includes all metadata fields.
 */
export function transformToContentFull(content: ContentWithRelations): ContentFull {
  return {
    ...transformToContentStandard(content),
    pages: content.pages,
    readingTime: content.readingTime,
    publishedDate: toISOString(content.publishedDate),
    isbn: content.isbn,
    firstCatalogUser: transformUserBrief(content.firstCatalogUser),
  };
}

// ============================================================================
// COLLECTION ITEM TRANSFORMERS
// ============================================================================

/**
 * Prisma QueueItem with content relations.
 */
type QueueItemWithRelations = QueueItem & {
  content: ContentWithRelations;
};

/**
 * Transform Prisma QueueItem to response format.
 */
export function transformToQueueItemWithContent(
  item: QueueItemWithRelations
): QueueItemWithContent {
  return {
    id: String(item.id),
    queueId: item.queueId,
    contentId: item.contentId,
    position: item.position,
    addedAt: toISOStringRequired(item.addedAt),
    content: transformToContentStandard(item.content),
  };
}

/**
 * Prisma ListItem with content relations.
 */
type ListItemWithRelations = ListItem & {
  content: ContentWithRelations;
};

/**
 * Transform Prisma ListItem to response format.
 */
export function transformToListItemWithContent(
  item: ListItemWithRelations
): ListItemWithContent {
  return {
    id: String(item.id),
    listId: item.listId,
    contentId: item.contentId,
    position: item.position,
    addedAt: toISOStringRequired(item.addedAt),
    content: transformToContentStandard(item.content),
  };
}

/**
 * Prisma LibraryItem with content and status relations.
 */
type LibraryItemWithRelations = LibraryItem & {
  content: ContentWithRelations;
  userStatuses?: UserContentStatus[];
};

/**
 * Transform Prisma LibraryItem to response format.
 */
export function transformToLibraryItemWithContent(
  item: LibraryItemWithRelations
): LibraryItemWithContent {
  // Get reading status from userStatuses if available
  const readingStatus = item.userStatuses?.[0]?.status ?? null;

  return {
    id: String(item.id),
    userId: item.userId,
    contentId: item.contentId,
    addedAt: toISOStringRequired(item.addedAt),
    readingStatus,
    content: transformToContentFull(item.content),
  };
}

/**
 * Prisma UserContentStatus with content relations.
 */
type UserContentStatusWithRelations = UserContentStatus & {
  content: ContentWithRelations;
};

/**
 * Transform Prisma UserContentStatus to response format.
 */
export function transformToUserContentStatusWithContent(
  status: UserContentStatusWithRelations
): UserContentStatusWithContent {
  return {
    id: String(status.id),
    userId: status.userId,
    contentId: status.contentId,
    status: status.status,
    progress: status.progress,
    startedAt: toISOString(status.startedAt),
    completedAt: toISOString(status.completedAt),
    createdAt: toISOStringRequired(status.createdAt),
    updatedAt: toISOStringRequired(status.updatedAt),
    content: transformToContentStandard(status.content),
  };
}

// ============================================================================
// POST/FEED TRANSFORMERS
// ============================================================================

/**
 * Prisma Post with content and user relations.
 */
type PostWithRelations = Post & {
  content: ContentWithRelations;
  user: User;
};

/**
 * Transform Prisma Post to response format.
 */
export function transformToPostWithContent(post: PostWithRelations): PostWithContent {
  const user = transformUser(post.user);
  // Assert user exists - this is a programming error if not
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const validUser = user!;

  return {
    id: String(post.id),
    userId: post.userId,
    contentId: post.contentId,
    actionType: post.actionType,
    createdAt: toISOStringRequired(post.createdAt),
    updatedAt: toISOStringRequired(post.updatedAt),
    content: transformToContentStandard(post.content),
    user: validUser,
  };
}

// ============================================================================
// BATCH TRANSFORMERS
// ============================================================================

/**
 * Transform array of queue items.
 */
export function transformQueueItems(items: QueueItemWithRelations[]): QueueItemWithContent[] {
  return items.map(transformToQueueItemWithContent);
}

/**
 * Transform array of list items.
 */
export function transformListItems(items: ListItemWithRelations[]): ListItemWithContent[] {
  return items.map(transformToListItemWithContent);
}

/**
 * Transform array of library items.
 */
export function transformLibraryItems(
  items: LibraryItemWithRelations[]
): LibraryItemWithContent[] {
  return items.map(transformToLibraryItemWithContent);
}

/**
 * Transform array of posts.
 */
export function transformPosts(posts: PostWithRelations[]): PostWithContent[] {
  return posts.map(transformToPostWithContent);
}
