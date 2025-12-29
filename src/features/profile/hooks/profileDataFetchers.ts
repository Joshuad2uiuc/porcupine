import type { ActionType } from '@prisma/client';

import { apiClient } from '../../../api/client';
import type { PostWithRelations } from '../../../lib/services/postService';
import { PROFILE_STATUS_LIMIT, DEFAULT_PAGE_SIZE } from '../../../shared/constants/validation';
import type { ReadingList } from '../../../shared/types';
import type { Queue, QueueItem } from '../../../shared/types/lists';
import type { ReadingHistoryData } from '../../content/ReadingHistoryPost';

interface ProfileData {
  id: string;
  handle?: string;
  displayName?: string;
  name?: string;
  joinDate?: string;
  createdAt?: string;
  following?: number;
  followers?: number;
  posts?: number;
  role?: string;
}

interface ApiPostResponse {
  id: string;
  userId: string;
  contentId: string;
  actionType: string;
  createdAt: string;
  content: {
    id: string;
    title: string;
    description?: string | null;
    type: string;
    url?: string | null;
    coverImage?: string | null;
    author?: {
      id: string;
      name: string;
    } | null;
    domain?: {
      id: string;
      name: string;
    } | null;
  };
  user: {
    id: string;
    name: string;
    handle: string;
  };
}

interface CurrentlyReadingItem {
  content: {
    id: string;
    title: string;
    author?: { name: string };
    type: string;
    description?: string;
    url?: string;
    coverImage?: string;
  };
  status: string;
  updatedAt: string;
  createdAt: string;
}

export async function fetchProfile(): Promise<{ profile: ProfileData; activity: unknown[] }> {
  const response = await apiClient.getProfile();
  const createdAtValue = response.createdAt instanceof Date ? response.createdAt.toISOString() : response.createdAt;
  return {
    profile: {
      ...response,
      createdAt: createdAtValue
    },
    activity: []
  };
}

export async function fetchUserPosts(): Promise<PostWithRelations[]> {
  const currentUser = await apiClient.getCurrentUser();
  const response = await apiClient.getUserPosts(currentUser.id);
  const postsData = response.data as ApiPostResponse[];

  return postsData.map((post: ApiPostResponse) => ({
    id: Number.parseInt(post.id),
    userId: post.userId,
    contentId: post.contentId,
    actionType: post.actionType.toUpperCase() as ActionType,
    createdAt: new Date(post.createdAt),
    updatedAt: new Date(post.createdAt),
    content: {
      id: post.content.id,
      title: post.content.title,
      description: post.content.description,
      type: post.content.type,
      url: post.content.url,
      coverImage: post.content.coverImage,
      author: post.content.author ? {
        id: post.content.author.id,
        name: post.content.author.name
      } : null,
      domain: post.content.domain ? {
        id: post.content.domain.id,
        name: post.content.domain.name
      } : null
    },
    user: {
      id: post.user.id,
      name: post.user.name,
      handle: post.user.handle
    }
  }));
}

export async function fetchHistory(): Promise<ReadingHistoryData[]> {
  await apiClient.getCurrentUser();

  const [partialResponse, finishedResponse] = await Promise.all([
    apiClient.getAllUserContentStatuses('PARTIALLY_READ', PROFILE_STATUS_LIMIT, 0),
    apiClient.getAllUserContentStatuses('COMPLETED', PROFILE_STATUS_LIMIT, 0)
  ]);

  const allStatuses = [
    ...partialResponse.statuses,
    ...finishedResponse.statuses
  ];

  const uniqueStatuses = new Map();
  allStatuses.forEach(statusItem => {
    const contentId = statusItem.content.id;
    if (contentId) {
      const existing = uniqueStatuses.get(contentId);
      if (!existing || new Date(statusItem.updatedAt) > new Date(existing.updatedAt)) {
        uniqueStatuses.set(contentId, statusItem);
      }
    }
  });

  const combinedHistory = [...uniqueStatuses.values()]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return combinedHistory.map(item => ({
    id: item.id ?? `${item.content?.id}-${item.status}`,
    contentId: item.content?.id,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    content: item.content,
    ...item
  }));
}

export async function fetchLists(): Promise<ReadingList[]> {
  const currentUser = await apiClient.getCurrentUser();
  const response = await apiClient.getUserLists(currentUser.id);
  return response as ReadingList[];
}

export interface QueueWithItems extends Queue {
  items: QueueItem[];
}

// Helper to transform author from API response
function transformAuthor(author: { id?: string; name: string } | null): { id: string; name: string } | undefined {
  if (!author) {
    return;
  }
  return {
    id: author.id ?? '',
    name: author.name
  };
}

// Helper to transform domain from API response
type DomainInput = string | { id: string; name: string } | undefined;
type DomainOutput = { id: string; name: string } | undefined;

function transformDomain(domain: DomainInput): DomainOutput {
  if (!domain) {
    return;
  }
  if (typeof domain === 'string') {
    return { id: '', name: domain };
  }
  return domain;
}

// Helper to get content type with fallback
function getContentType(type: string | undefined, contentType: string | undefined): string {
  const primaryType = type ?? contentType;
  return primaryType ?? 'article';
}

// Helper to get URL with fallback
function getUrl(url: string | undefined, contentUrl: string | undefined): string | undefined {
  return url ?? contentUrl;
}

// Helper to get cover image with fallback
function getCoverImage(coverImage: string | undefined, thumbnailUrl: string | undefined): string | undefined {
  return coverImage ?? thumbnailUrl;
}

export async function fetchQueueWithItems(): Promise<QueueWithItems | null> {
  await apiClient.getCurrentUser();
  const queueResponse = await apiClient.getQueue();

  // Transform API response to QueueWithItems
  return {
    id: queueResponse.id,
    userId: queueResponse.userId,
    createdAt: queueResponse.createdAt,
    updatedAt: queueResponse.updatedAt,
    itemCount: queueResponse.itemCount,
    items: queueResponse.items.map(item => {
      const author = transformAuthor(item.content.author);
      const domain = transformDomain(item.content.domain);
      const contentType = getContentType(item.content.type, item.content.contentType);
      const url = getUrl(item.content.url, item.content.contentUrl);
      const coverImage = getCoverImage(item.content.coverImage, item.content.thumbnailUrl);
      const savedDate = item.content.savedDate ?? new Date().toISOString();

      return {
        id: item.id,
        queueId: item.queueId,
        contentId: item.contentId,
        userId: item.userId,
        position: item.position,
        addedAt: item.addedAt,
        title: item.content.title,
        description: item.content.description,
        type: contentType,
        url,
        coverImage,
        author,
        domain,
        content: {
          id: item.content.id,
          title: item.content.title,
          description: item.content.description,
          type: contentType,
          url,
          coverImage,
          createdAt: savedDate,
          updatedAt: savedDate,
          author,
          domain,
        }
      };
    })
  };
}

export async function fetchCurrentlyReadingContent(): Promise<CurrentlyReadingItem[]> {
  await apiClient.getCurrentUser();

  const [readingResponse, pausedResponse] = await Promise.all([
    apiClient.getAllUserContentStatuses('READING', DEFAULT_PAGE_SIZE, 0),
    apiClient.getAllUserContentStatuses('PAUSED', DEFAULT_PAGE_SIZE, 0)
  ]);

  const allStatuses = [
    ...readingResponse.statuses,
    ...pausedResponse.statuses
  ];

  const uniqueStatuses = new Map();
  allStatuses.forEach(statusItem => {
    const contentId = statusItem.content.id;
    if (contentId) {
      const existing = uniqueStatuses.get(contentId);
      if (!existing || new Date(statusItem.updatedAt) > new Date(existing.updatedAt)) {
        uniqueStatuses.set(contentId, statusItem);
      }
    }
  });

  const combinedCurrently = [...uniqueStatuses.values()]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return combinedCurrently as CurrentlyReadingItem[];
}
