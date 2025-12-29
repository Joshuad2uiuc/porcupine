/**
 * Search API Helper Functions
 *
 * This module contains helper functions for the search API route
 * to reduce complexity and improve maintainability.
 */

import type { Prisma } from '@prisma/client';

/**
 * Adds search conditions for single terms or quoted phrases
 */
function addSingleTermConditions(
  searchConditions: Array<Record<string, unknown>>,
  originalQuery: string
): void {
  const searchQuery = originalQuery.replace(/"/g, '').trim();

  // High priority matches (exact field matches)
  searchConditions.push(
    { title: { contains: searchQuery, mode: 'insensitive' } },
    { author: { name: { contains: searchQuery, mode: 'insensitive' } } }
  );

  // Also add partial matches for author names (handles "John Smith" vs "Smith, John")
  if (searchQuery.includes(' ')) {
    const nameParts = searchQuery.split(' ');
    searchConditions.push(
      ...nameParts.map(part => ({ author: { name: { contains: part.trim(), mode: 'insensitive' } } }))
    );
  }
}

/**
 * Adds search conditions for common author name patterns
 */
function addAuthorNamePatterns(
  searchConditions: Array<Record<string, unknown>>,
  searchTerms: string[]
): void {
  // "Last, First" vs "First Last" patterns
  if (searchTerms.length === 2) {
    const [first, second] = searchTerms;
    searchConditions.push(
      // Try "First Last" order
      { author: { name: { contains: `${first} ${second}`, mode: 'insensitive' } } },
      // Try "Last, First" order
      { author: { name: { contains: `${second}, ${first}`, mode: 'insensitive' } } },
      { author: { name: { contains: `${second} ${first}`, mode: 'insensitive' } } }
    );
  }
}

/**
 * Adds search conditions for initials (e.g., "J.K. Rowling" vs "JK Rowling")
 */
function addInitialPatterns(
  searchConditions: Array<Record<string, unknown>>,
  originalQuery: string,
  searchTerms: string[]
): void {
  const queryWithDots = searchTerms.map(term =>
    term.length === 1 ? `${term}.` : term
  ).join(' ');
  const queryWithoutDots = originalQuery.replace(/\./g, '');

  if (queryWithDots !== originalQuery) {
    searchConditions.push(
      { author: { name: { contains: queryWithDots, mode: 'insensitive' } } },
      { title: { contains: queryWithDots, mode: 'insensitive' } }
    );
  }

  if (queryWithoutDots !== originalQuery) {
    searchConditions.push(
      { author: { name: { contains: queryWithoutDots, mode: 'insensitive' } } },
      { title: { contains: queryWithoutDots, mode: 'insensitive' } }
    );
  }
}

/**
 * Adds search conditions for multiple terms
 */
function addMultiTermConditions(
  searchConditions: Array<Record<string, unknown>>,
  originalQuery: string,
  searchTerms: string[]
): void {
  // 1. Exact phrase matches (highest priority)
  searchConditions.push(
    { title: { contains: originalQuery, mode: 'insensitive' } },
    { author: { name: { contains: originalQuery, mode: 'insensitive' } } }
  );

  // 2. All terms present in title (second priority)
  const titleAllTermsConditions = searchTerms.map(term => ({
    title: { contains: term, mode: 'insensitive' }
  }));
  if (titleAllTermsConditions.length > 1) {
    searchConditions.push({ AND: titleAllTermsConditions });
  }

  // 3. All terms present in author name (second priority)
  const authorAllTermsConditions = searchTerms.map(term => ({
    author: { name: { contains: term, mode: 'insensitive' } }
  }));
  if (authorAllTermsConditions.length > 1) {
    searchConditions.push({ AND: authorAllTermsConditions });
  }

  // 4. Any individual term matches (third priority)
  searchConditions.push(
    // Individual terms in title
    ...searchTerms.map(term => ({ title: { contains: term, mode: 'insensitive' } })),
    // Individual terms in author
    ...searchTerms.map(term => ({ author: { name: { contains: term, mode: 'insensitive' } } }))
  );

  // 5. Handle common author name patterns
  addAuthorNamePatterns(searchConditions, searchTerms);

  // 6. Handle initials
  addInitialPatterns(searchConditions, originalQuery, searchTerms);
}

/**
 * Builds search conditions for content searches
 */
export function buildContentSearchConditions(
  query: string
): Array<Record<string, unknown>> {
  const originalQuery = query.trim();
  const searchTerms = originalQuery.toLowerCase().split(/\s+/);
  const searchConditions: Array<Record<string, unknown>> = [];

  // For single terms or quoted phrases, search across multiple fields
  if (searchTerms.length === 1 || originalQuery.includes('"')) {
    addSingleTermConditions(searchConditions, originalQuery);
  } else {
    addMultiTermConditions(searchConditions, originalQuery, searchTerms);
  }

  return searchConditions;
}

/**
 * Builds the content where clause for search
 */
export function buildContentSearchWhereClause(
  type: string,
  query: string
): Prisma.ContentWhereInput {
  const contentWhereClause: Prisma.ContentWhereInput = {
    deletedAt: null // Exclude soft-deleted content
  };

  // Add type filter if specified and not 'all'
  if (type !== 'all' && type !== 'content' && type) {
    const typeMapping: Record<string, string> = {
      book: 'BOOK',
      article: 'ARTICLE',
      paper: 'PAPER',
      blog: 'BLOG',
      essay: 'ESSAY'
    };

    const mappedType = typeMapping[type.toLowerCase()];
    if (mappedType) {
      contentWhereClause.type = mappedType as Prisma.EnumContentTypeFilter<'Content'>;
    }
  }

  // Add search query with enhanced flexible matching
  if (query.trim()) {
    const searchConditions = buildContentSearchConditions(query);
    contentWhereClause.OR = searchConditions;
  }

  return contentWhereClause;
}

/**
 * Builds user search conditions
 */
export function buildUserSearchConditions(query: string): Array<Record<string, unknown>> {
  const searchTerms = query.trim().toLowerCase().split(/\s+/);
  const userSearchConditions: Array<Record<string, unknown>> = [];

  // For single terms or phrases, search across name and handle
  if (searchTerms.length === 1 || query.includes('"')) {
    const searchQuery = query.replace(/"/g, '').trim();
    userSearchConditions.push(
      { name: { contains: searchQuery, mode: 'insensitive' } },
      { handle: { contains: searchQuery, mode: 'insensitive' } }
    );
  } else {
    // For multiple terms, search for any term in name or handle
    userSearchConditions.push(
      // Full query in name
      { name: { contains: query, mode: 'insensitive' } },
      // Full query in handle
      { handle: { contains: query, mode: 'insensitive' } },
      // Any term in name
      ...searchTerms.map(term => ({ name: { contains: term, mode: 'insensitive' } })),
      // Any term in handle
      ...searchTerms.map(term => ({ handle: { contains: term, mode: 'insensitive' } }))
    );
  }

  return userSearchConditions;
}

/**
 * Builds the user where clause for search
 */
export function buildUserSearchWhereClause(query: string): Prisma.UserWhereInput {
  const userWhereClause: Prisma.UserWhereInput = {
    deletedAt: null // Exclude soft-deleted users
  };

  if (query.trim()) {
    const userSearchConditions = buildUserSearchConditions(query);
    userWhereClause.OR = userSearchConditions;
  }

  return userWhereClause;
}

/**
 * Determines if content search should be performed based on type
 */
export function shouldSearchContent(type: string): boolean {
  const isContentType = ['book', 'article', 'paper', 'blog', 'essay'].includes(type.toLowerCase());
  const isAllOrContent = type === 'all' || type === 'content';
  return isAllOrContent || isContentType;
}

/**
 * Determines if user search should be performed based on type
 */
export function shouldSearchUsers(type: string): boolean {
  return type === 'all' || type === 'user';
}

/**
 * Interface for database user result
 */
interface DbUser {
  id: string;
  name: string;
  handle: string;
  createdAt: Date;
}

/**
 * Interface for database client with follow methods
 */
interface DbClient {
  follow: {
    findUnique: (
      args: { where: { followerId_followingId: { followerId: string; followingId: string } } }
    ) => Promise<unknown>;
    findMany: (
      args: { where: { followerId: string; followingId: { in: string[] } }; select: { followingId: true } }
    ) => Promise<Array<{ followingId: string }>>;
    count: (args: { where: { followerId?: string; followingId?: string } }) => Promise<number>;
    groupBy: (
      args: { by: readonly ['followingId'] | readonly ['followerId']; where: { followerId?: { in: string[] }; followingId?: { in: string[] } }; _count: boolean }
    ) => Promise<Array<{ followerId?: string; followingId?: string; _count: number }>>;
  };
}

/**
 * Enriched user result type
 */
interface EnrichedUser {
  id: string;
  handle: string;
  displayName: string;
  joinDate: string;
  following: number;
  followers: number;
  isFollowing: boolean;
}

/**
 * Enriches multiple users with follow status and counts in a single batch
 * This prevents N+1 queries by fetching all follow data in 3 queries instead of 3*N
 */
export async function enrichUsersWithFollowStatus(
  dbUsers: DbUser[],
  currentUserId: string,
  db: DbClient
): Promise<EnrichedUser[]> {
  if (dbUsers.length === 0) {
    return [];
  }

  const userIds = dbUsers.map(u => u.id);

  // Batch query 1: Get which users the current user is following
  const followRelations = await db.follow.findMany({
    where: {
      followerId: currentUserId,
      followingId: { in: userIds }
    },
    select: { followingId: true }
  });
  const followingSet = new Set(followRelations.map(f => f.followingId));

  // Batch query 2: Get follower counts for all users
  const followerCounts = await db.follow.groupBy({
    by: ['followingId'] as const,
    where: { followingId: { in: userIds } },
    _count: true
  });
  const followerCountMap = new Map(followerCounts.map(c => [c.followingId, c._count]));

  // Batch query 3: Get following counts for all users
  const followingCounts = await db.follow.groupBy({
    by: ['followerId'] as const,
    where: { followerId: { in: userIds } },
    _count: true
  });
  const followingCountMap = new Map(followingCounts.map(c => [c.followerId, c._count]));

  // Map results to enriched user objects
  return dbUsers.map(dbUser => ({
    id: dbUser.id,
    handle: dbUser.handle,
    displayName: dbUser.name,
    joinDate: dbUser.createdAt.toISOString(),
    following: followingCountMap.get(dbUser.id) ?? 0,
    followers: followerCountMap.get(dbUser.id) ?? 0,
    isFollowing: followingSet.has(dbUser.id)
  }));
}

/**
 * Enriches user results with follow status and counts (single user - kept for backwards compatibility)
 */
export async function enrichUserWithFollowStatus(
  dbUser: DbUser,
  currentUserId: string,
  db: DbClient
): Promise<EnrichedUser> {
  // Use the batched version with a single user
  const results = await enrichUsersWithFollowStatus([dbUser], currentUserId, db);
  // We know results[0] exists because we passed exactly one user
  const result = results[0];
  if (!result) {
    // This should never happen - we passed exactly one user
    // eslint-disable-next-line no-restricted-syntax
    throw new Error('Unexpected: enrichUsersWithFollowStatus returned empty array for single user');
  }
  return result;
}
