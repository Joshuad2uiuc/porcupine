import { apiClient } from '../../../api/client';
import type { ContentData } from '../../../shared/types/content';
import type { UserData } from '../../../shared/types/user';

export interface SearchContentResult {
  id: string;
  title: string;
  type: string;
  author?: string | { name: string; id?: string };
  description?: string;
  domain?: string;
  publishedDate?: string;
  createdAt?: string;
  coverImage?: string;
  pages?: number;
  readingTime?: number;
  publisher?: string;
  url?: string;
  inLibrary?: boolean;
  hasRead?: boolean;
  wantToRead?: boolean;
}

export interface SearchResponse {
  contentResults?: SearchContentResult[];
  userResults?: UserData[];
  contentTotal?: number;
  userTotal?: number;
  total?: number;
  query?: string;
  type?: string;
}

export interface SearchFilters {
  type?: string;
  domain?: string;
  dateRange?: string;
  sortBy?: 'relevance' | 'date' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export class SearchService {
  static async search(query: string, filters?: SearchFilters): Promise<SearchResponse> {
    const type = filters?.type ?? 'all';
    const otherFilters = filters ? { ...filters } : {};
    delete otherFilters.type;

    const response = await apiClient.search(query, type, otherFilters);

    // Transform user results to match UserData interface
    const userResults = response.userResults?.map(user => ({
      id: user.id,
      handle: user.handle,
      displayName: user.displayName,
      joinDate: user.joinDate,
      following: user.followingCount,
      followers: user.followersCount,
      avatar: user.avatar,
      isFollowing: user.isFollowing
    }));

    return {
      ...response,
      userResults
    };
  }

  static convertToContentData(response: SearchResponse): ContentData[] {
    const items = response.contentResults ?? [];

    if (!Array.isArray(items)) {return [];}

    return items.map(item => {
      let author: { name: string } | undefined;
      if (item.author) {
        if (typeof item.author === 'object' && item.author.name) {
          author = { name: item.author.name };
        } else if (typeof item.author === 'string') {
          author = { name: item.author };
        }
      }

      return {
        id: item.id,
        title: item.title,
        type: item.type as ContentData['type'],
        author,
        domain: item.domain,
        publishedDate: item.publishedDate ?? '',
        description: item.description ?? '',
        publisher: item.publisher,
        pages: item.pages,
        readingTime: item.readingTime,
        coverImage: item.coverImage,
        url: item.url,
        inLibrary: item.inLibrary ?? false,
        hasRead: item.hasRead ?? false,
        wantToRead: item.wantToRead ?? false
      };
    });
  }

  static getUserResults(response: SearchResponse): UserData[] {
    return response.userResults ?? [];
  }

  static getSearchStats(response: SearchResponse) {
    return {
      contentTotal: response.contentTotal ?? 0,
      userTotal: response.userTotal ?? 0,
      total: response.total ?? 0,
      query: response.query ?? '',
      type: response.type ?? ''
    };
  }

  static validateQuery(query: string): { isValid: boolean; error?: string } {
    if (!query.trim()) {
      return { isValid: false, error: 'Search query cannot be empty' };
    }

    const normalizedQuery = this.normalizeSearchQuery(query);

    if (normalizedQuery.length < 2) {
      return { isValid: false, error: 'Search query must be at least 2 characters' };
    }

    if (normalizedQuery.length > 100) {
      return { isValid: false, error: 'Search query must be less than 100 characters' };
    }

    return { isValid: true };
  }

  static normalizeSearchQuery(query: string): string {
    return query
      .trim()
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[^\s\w"'.-]/g, '') // Keep quotes, hyphens, apostrophes, periods for initials
      .replace(/([A-Z])\s+([A-Z])\s+/g, '$1. $2. ') // Convert "J K" to "J. K. "
      .replace(/([A-Z])([A-Z])\s/g, '$1. $2. '); // Convert "JK " to "J. K. "
  }

  static formatSearchQuery(query: string): string {
    return this.normalizeSearchQuery(query);
  }
}
