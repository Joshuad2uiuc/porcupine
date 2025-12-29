import { json } from '@solidjs/router';

import { db } from '~/lib/db';
import {
  buildContentSearchWhereClause,
  buildUserSearchWhereClause,
  shouldSearchContent,
  shouldSearchUsers,
  enrichUsersWithFollowStatus
} from '~/lib/helpers/searchApiHelpers';
import type { AuthenticatedRouteHandler, SearchRouteResponse } from '~/shared/types/api';

export const GET: AuthenticatedRouteHandler = async(event) => {
  const user = event.locals.user; // ✅ Now directly typed as User

  const url = new URL(event.request.url);
  const query = url.searchParams.get('q') ?? '';
  const type = url.searchParams.get('type') ?? 'all';
  const limit = Number.parseInt(url.searchParams.get('limit') ?? '20');
  const offset = Number.parseInt(url.searchParams.get('offset') ?? '0');

  let contentResults: SearchRouteResponse['contentResults'] = [];
  let userResults: SearchRouteResponse['userResults'] = [];
  let contentTotal = 0;
  let userTotal = 0;

  // Search content if type is 'all' or 'content' or a specific content type
  if (shouldSearchContent(type)) {
    // Build where clause for content search
    const contentWhereClause = buildContentSearchWhereClause(type, query);

    // Execute content search query
    // const contentSearchStart = Date.now() // Performance tracking
    const dbContentResults = await db.content.findMany({
      where: contentWhereClause,
      include: {
        author: true,
        domain: true,
        firstCatalogUser: true
      },
      orderBy: [
        // Prioritize newer content, but we could add relevance scoring here in the future
        { createdAt: 'desc' }
      ],
      take: type === 'all' ? Math.floor(limit / 2) : limit,
      skip: offset
    });

    // Transform database results to match SearchRouteResponse type
    contentResults = dbContentResults.map(content => ({
      id: content.id,
      title: content.title,
      type: content.type,
      createdAt: content.createdAt.toISOString(),
      updatedAt: content.updatedAt.toISOString(),
      ...(content.description && { description: content.description }),
      ...(content.url && { url: content.url }),
      ...(content.coverImage && { coverImage: content.coverImage }),
      ...(content.author && { author: { name: content.author.name, id: content.author.id } }),
      ...(content.domain?.name && { domainName: content.domain.name }),
      ...(content.publishedDate && { publishedDate: content.publishedDate })
    }));

    // Get total count for pagination
    contentTotal = await db.content.count({
      where: contentWhereClause
    });

    // Performance tracking: const contentSearchTime = Date.now() - contentSearchStart
  }

  // Search users if type is 'all' or 'user'
  if (shouldSearchUsers(type)) {
    const userWhereClause = buildUserSearchWhereClause(query);

    // Execute user search query
    // const userSearchStart = Date.now() // Performance tracking
    const dbUsers = await db.user.findMany({
      where: userWhereClause,
      select: {
        id: true,
        name: true,
        handle: true,
        createdAt: true
      },
      orderBy: [
        // Prioritize by creation date for now (could add follower count later)
        { createdAt: 'desc' }
      ],
      take: type === 'all' ? Math.floor(limit / 2) : limit,
      skip: offset
    });

    // Batch enrich users with follow status (prevents N+1 queries)
    // Type assertion needed due to DbClient interface being a subset of PrismaClient
    const dbClient = db as unknown as Parameters<typeof enrichUsersWithFollowStatus>[2];
    userResults = await enrichUsersWithFollowStatus(dbUsers, user.id, dbClient);

    // Get total count for pagination
    userTotal = await db.user.count({
      where: userWhereClause
    });

    // Performance tracking: const userSearchTime = Date.now() - userSearchStart
  }

  const searchResults: SearchRouteResponse = {
    contentResults,
    userResults,
    contentTotal,
    userTotal,
    total: contentTotal + userTotal,
    query,
    type,
    // Legacy support - also include results for backward compatibility
    results: contentResults
  };

  return json(searchResults);
};
