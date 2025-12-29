import type { Prisma, Post, Content, User, Author, Domain } from '@prisma/client';
import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { DEFAULT_PAGE_SIZE } from '~/shared/constants/validation';

// Define the partial user type for selected fields (excludes sensitive data like passwordHash)
type PartialUser = Pick<User, 'id' | 'name' | 'handle' | 'email' | 'role' | 'createdAt'>;

// Define the exact type structure returned by our Prisma query
type PostWithRelations = Post & {
  content: Content & {
    author: Author | null;
    domain: Domain | null;
    firstCatalogUser: PartialUser | null;
  };
  user: PartialUser;
}

interface FeedResponse {
  posts: PostWithRelations[];
  cursor: string | null;
}


export async function GET(event: { request: Request }): Promise<Response> {
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user } = authResult;

  const url = new URL(event.request.url);
  const feedType = url.searchParams.get('type') ?? 'following';

  let whereClause: Prisma.PostWhereInput = {};

  // Helper function to build following feed where clause
  const buildFollowingWhereClause = async(): Promise<Prisma.PostWhereInput> => {
    const followedUsers = await db.follow.findMany({
      where: { followerId: user.id },
      select: { followingId: true }
    });

    const followedUserIds = followedUsers.map(f => f.followingId);
    const userIds = [user.id, ...followedUserIds]; // Include own posts + followed users

    return {
      userId: {
        in: userIds
      }
    };
  };

  if (feedType === 'following') {
    whereClause = await buildFollowingWhereClause();
  } else if (feedType === 'explore') {
    // For explore feed, get all public posts (we'll implement this later if needed)
    whereClause = {};
  } else {
    // Default to following behavior
    whereClause = await buildFollowingWhereClause();
  }

  const posts: PostWithRelations[] = await db.post.findMany({
    where: {
      ...whereClause,
      content: {
        deletedAt: null // Exclude soft-deleted content
      }
    },
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          firstCatalogUser: {
            select: {
              id: true,
              name: true,
              handle: true,
              email: true,
              role: true,
              createdAt: true
              // Explicitly omit passwordHash
            }
          }
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
          role: true,
          createdAt: true
          // Explicitly omit passwordHash
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: DEFAULT_PAGE_SIZE
  });

  const response: FeedResponse = {
    posts,
    cursor: null // Cursor-based pagination can be added for infinite scroll support
  };

  return json(response);
}
