/**
 * Post Service
 *
 * Business logic for post operations, separated from route handlers.
 */

import type { ActionType, PrismaClient } from '@prisma/client';

import { syncActionToStatus, type SyncActionToStatusParams } from '../../shared/utils/contentUtils';

export interface CreatePostParams {
  userId: string
  contentId: string
  actionType: ActionType
}

export interface PostWithRelations {
  id: number
  userId: string
  contentId: string
  actionType: ActionType
  createdAt: Date
  updatedAt: Date
  content: {
    id: string
    title: string
    description?: string | null
    type: string
    url?: string | null
    coverImage?: string | null
    author?: {
      id: string
      name: string
    } | null
    domain?: {
      id: string
      name: string
    } | null
  }
  user: {
    id: string
    name: string
    handle: string
  }
}

export interface PostCreateResult {
  post: PostWithRelations
  syncResult: unknown
}

/**
 * Check if a post already exists for this user, content, and action type
 */
export async function checkDuplicatePost(
  db: PrismaClient,
  userId: string,
  contentId: string,
  actionType: ActionType
): Promise<{ id: number } | null> {
  return db.post.findFirst({
    where: {
      userId,
      contentId,
      actionType
    },
    select: { id: true }
  });
}

/**
 * Verify that content exists and is not soft-deleted
 */
export async function verifyContentExists(
  db: PrismaClient,
  contentId: string
): Promise<boolean> {
  const content = await db.content.findUnique({
    where: { id: contentId, deletedAt: null },
    select: { id: true }
  });
  return content !== null;
}

/**
 * Create a new post with status synchronization
 */
export async function createPost(
  db: PrismaClient,
  params: CreatePostParams
): Promise<PostCreateResult> {
  const { userId, contentId, actionType } = params;

  return db.$transaction(async(prisma) => {
    // Create post
    const post = await prisma.post.create({
      data: {
        userId,
        contentId,
        actionType
      },
      include: {
        content: {
          include: {
            author: true,
            domain: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            handle: true
          }
        }
      }
    });

    // Sync Post action to LibraryStatus if applicable
    const syncResult = await syncActionToStatus({
      userId,
      contentId,
      actionType,
      prisma: prisma as unknown as SyncActionToStatusParams['prisma']
    });

    return { post, syncResult };
  });
}

/**
 * Delete a post by ID
 */
export async function deletePost(
  db: PrismaClient,
  postId: number,
  userId: string
): Promise<void> {
  await db.post.delete({
    where: {
      id: postId,
      userId // Ensure user owns this post
    }
  });
}

/**
 * Get a post by ID with relations
 */
export async function getPostById(
  db: PrismaClient,
  postId: number
): Promise<PostWithRelations | null> {
  return db.post.findUnique({
    where: { id: postId },
    include: {
      content: {
        include: {
          author: true,
          domain: true
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          handle: true
          // Explicitly omit passwordHash
        }
      }
    }
  });
}

/**
 * Get posts for a user (excludes posts with soft-deleted content)
 */
export async function getUserPosts(
  db: PrismaClient,
  userId: string,
  limit = 50,
  offset = 0
): Promise<PostWithRelations[]> {
  return db.post.findMany({
    where: {
      userId,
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
      },
      user: {
        select: {
          id: true,
          name: true,
          handle: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset
  });
}

