import { json } from '@solidjs/router';

import { db } from '~/lib/db';
// import { getAuthenticatedUser } from '~/lib/middlewareHelpers' // REMOVED: Using global typing
import type { ApiResponseSuccess, UserRouteParams, AuthenticatedRouteHandlerWithParams } from '~/shared/types/api';

// Types for reading history
interface Content {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  coverImage: string | null;
  readingTime: number | null;
  pages: number | null;
  publishedDate: Date | null;
  domainId: string | null;
  firstCatalogedBy: string | null;
  author?: {
    id: string;
    name: string;
  };
  domain?: string;
  inLibrary: boolean;
  hasRead: boolean;
  wantToRead: boolean;
}

interface User {
  id: string;
  name: string | null;
  handle: string | null;
}

interface ReadingHistoryItem {
  id: string;
  userId: string;
  contentId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  content: Content;
  user: User;
}

interface ReadingHistoryResponse {
  readingHistory: ReadingHistoryItem[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export const GET: AuthenticatedRouteHandlerWithParams<UserRouteParams> = async(event) => {
  const url = new URL(event.request.url);
  const limit = Number.parseInt(url.searchParams.get('limit') ?? '20');
  const offset = Number.parseInt(url.searchParams.get('offset') ?? '0');
  const status = url.searchParams.get('status'); // Filter by specific status if provided

  // Build where clause - always exclude NONE status (removed items shouldn't appear in history)
  const whereClause: {
    userId: string;
    status: { not: 'NONE' } | 'READING' | 'PAUSED' | 'PARTIALLY_READ' | 'COMPLETED';
  } = {
    userId: event.params.userId,
    status: { not: 'NONE' }
  };

  // Add status filter if provided (overrides the default exclusion)
  if (status && status !== 'all') {
    whereClause.status = status.toUpperCase() as 'READING' | 'PAUSED' | 'PARTIALLY_READ' | 'COMPLETED';
  }

  // Fetch reading history with content details
  const readingHistory = await db.userContentStatus.findMany({
    where: whereClause,
    include: {
      content: {
        include: {
          author: true,
          domain: true,
          firstCatalogUser: true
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
    orderBy: {
      updatedAt: 'desc'
    },
    take: limit,
    skip: offset
  });

  // Get total count for pagination
  const total = await db.userContentStatus.count({
    where: whereClause
  });

  // Transform the data to match the expected format
  const transformedHistory: ReadingHistoryItem[] = readingHistory.map((item): ReadingHistoryItem => ({
    id: item.id.toString(),
    userId: item.userId,
    contentId: item.contentId,
    status: item.status,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    content: {
      id: item.content.id,
      title: item.content.title,
      description: item.content.description,
      type: item.content.type.toLowerCase(),
      url: item.content.url,
      coverImage: item.content.coverImage,
      readingTime: item.content.readingTime,
      pages: item.content.pages,
      publishedDate: item.content.publishedDate,
      domainId: item.content.domainId,
      firstCatalogedBy: item.content.firstCatalogedBy,
      ...(item.content.author && {
        author: {
          id: item.content.author.id,
          name: item.content.author.name
        }
      }),
      domain: item.content.domain?.name,
      inLibrary: false, // Will be determined by the frontend
      hasRead: false, // Will be determined by the frontend
      wantToRead: false // Will be determined by the frontend
    },
    user: item.user
  }));

  const response: ReadingHistoryResponse = {
    readingHistory: transformedHistory,
    total,
    limit,
    offset,
    hasMore: offset + limit < total
  };

  return json(response as unknown as ApiResponseSuccess<ReadingHistoryResponse>);
};
