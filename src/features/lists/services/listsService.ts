import { apiClient } from '../../../api/client';
import type { ReadingList, List } from '../../../shared/types';
import type { ContentData } from '../../../shared/types/content';
import type { Result } from '../../../shared/types/utility';
import { toContentData } from '../../../shared/utils/toContentData';

export interface ListsFilters {
  sortBy: 'title' | 'updated' | 'created';
  showPublicOnly: boolean;
}

export interface CreateListForm {
  name: string;
  description: string;
  isPublic: boolean;
}

interface ApiListResponse {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt?: string;
  itemCount?: number;
}

export class ListsService {
  static async fetchLists(): Promise<ReadingList[]> {
    const apiLists = await apiClient.getLists();
    // Map API response to ReadingList format
    return apiLists.map((list: List): ReadingList => ({
      id: list.id,
      userId: list.userId,
      name: list.name,
      title: list.name, // Map name to title for backward compatibility
      description: list.description ?? '',
      visibility: list.isPublic ? 'public' : 'private',
      createdAt: list.createdAt,
      updatedAt: list.updatedAt,
      itemCount: list.itemCount ?? 0,
      ownerId: list.userId,
      isPublic: list.isPublic
    }));
  }

  static async createList(data: CreateListForm): Promise<ReadingList> {
    const apiList = await apiClient.createList({
      name: data.name,
      isPublic: data.isPublic
    }) as ApiListResponse;
    // Map API response to ReadingList format
    return {
      id: apiList.id,
      userId: apiList.userId,
      name: apiList.name,
      title: apiList.name, // Map name to title
      description: data.description,
      visibility: apiList.isPublic ? 'public' : 'private',
      createdAt: apiList.createdAt,
      updatedAt: apiList.updatedAt ?? apiList.createdAt,
      itemCount: apiList.itemCount ?? 0,
      ownerId: apiList.userId,
      isPublic: apiList.isPublic
    };
  }

  static async updateList(listId: string, data: Partial<CreateListForm>): Promise<ReadingList> {
    const apiList = await apiClient.updateList(listId, {
      name: data.name,
      isPublic: data.isPublic
    }) as ApiListResponse;
    // Map API response to ReadingList format
    return {
      id: apiList.id,
      userId: apiList.userId,
      name: apiList.name,
      title: apiList.name, // Map name to title
      description: data.description ?? '',
      visibility: apiList.isPublic ? 'public' : 'private',
      createdAt: apiList.createdAt,
      updatedAt: apiList.updatedAt ?? apiList.createdAt,
      itemCount: apiList.itemCount ?? 0,
      ownerId: apiList.userId,
      isPublic: apiList.isPublic
    };
  }

  static async deleteList(listId: string): Promise<void> {
    await apiClient.deleteList(listId);
  }

  static filterAndSortLists(lists: ReadingList[], filters: ListsFilters): ReadingList[] {
    let filtered = [...lists];

    // Filter by public status
    if (filters.showPublicOnly) {
      filtered = filtered.filter(list => list.isPublic);
    }

    // Sort lists
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'title':
          return (a.title ?? a.name).localeCompare(b.title ?? b.name);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
        default:
          return new Date(b.updatedAt ?? b.createdAt).getTime() - new Date(a.updatedAt ?? a.createdAt).getTime();
      }
    });

    return filtered;
  }

  static validateListForm(form: CreateListForm): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const MAX_NAME_LENGTH = 100;
    const MAX_DESCRIPTION_LENGTH = 500;

    if (!form.name.trim()) {
      errors.push('Name is required');
    } else if (form.name.length > MAX_NAME_LENGTH) {
      errors.push('Name must be less than 100 characters');
    }

    if (form.description && form.description.length > MAX_DESCRIPTION_LENGTH) {
      errors.push('Description must be less than 500 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static getDefaultForm(): CreateListForm {
    return {
      name: '',
      description: '',
      isPublic: false
    };
  }

  static getSortOptions() {
    return [
      { value: 'updated', label: 'Recently Updated' },
      { value: 'created', label: 'Recently Created' },
      { value: 'title', label: 'Title (A-Z)' }
    ];
  }

  static formatListStats(list: ReadingList): string {
    const itemCount = list.itemCount ?? 0;
    return `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
  }

  static formatLastUpdated(list: ReadingList): string {
    if (!list.updatedAt) {return 'Never';}

    const date = new Date(list.updatedAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const MS_PER_SECOND = 1000;
    const SECONDS_PER_MINUTE = 60;
    const MINUTES_PER_HOUR = 60;
    const HOURS_PER_DAY = 24;
    const MS_PER_DAY = MS_PER_SECOND * SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY;
    const DAYS_PER_WEEK = 7;
    const DAYS_PER_MONTH = 30;
    const diffDays = Math.floor(diffMs / MS_PER_DAY);

    if (diffDays === 0) {return 'Today';}
    if (diffDays === 1) {return 'Yesterday';}
    if (diffDays < DAYS_PER_WEEK) {return `${diffDays} days ago`;}
    if (diffDays < DAYS_PER_MONTH) {return `${Math.floor(diffDays / DAYS_PER_WEEK)} weeks ago`;}

    return date.toLocaleDateString();
  }

  // List detail operations
  static async getListWithItems(listId: string): Promise<Result<{ list: ReadingList; items: ContentData[] }>> {
    const data = await apiClient.getList(listId).then(
      (listData) => listData as ApiListResponse & {
        items?: Array<{
          id: string;
          content: {
            id: string;
            title: string;
            type?: string;
            contentType?: string;
            description?: string | null;
            url?: string | null;
            contentUrl?: string | null;
            coverImage?: string | null;
            thumbnailUrl?: string | null;
            author?: { name: string; id?: string } | null;
            domain?: string | { id: string; name: string } | null;
            createdAt?: string;
          };
          addedAt: string;
          position: number;
        }>;
      },
      (error) => {
        return {
          success: false,
          error: error instanceof Error ? error : new Error('Failed to fetch list with items')
        } as Result<{ list: ReadingList; items: ContentData[] }>;
      }
    );

    if (!('id' in data)) {
      return data;
    }

    if (!data.id || !data.name) {
      return {
        success: false,
        error: new Error('Invalid response format: missing required properties')
      };
    }

    // Map API response to ReadingList format
    const mappedList: ReadingList = {
      id: data.id,
      userId: data.userId,
      name: data.name,
      title: data.name,
      description: data.description ?? '',
      visibility: data.isPublic ? 'public' : 'private',
      createdAt: data.createdAt,
      updatedAt: data.updatedAt ?? data.createdAt,
      itemCount: data.items?.length ?? 0,
      ownerId: data.userId,
      isPublic: data.isPublic
    };

    // Transform list items using toContentData
    const items: ContentData[] = (data.items ?? []).map((item) => {
      const content = item.content;

      // Extract type with fallback chain (avoid chained ?? operator)
      const contentType = content.type ?? content.contentType;
      const finalType = (contentType ?? 'ARTICLE') as 'ARTICLE' | 'BOOK' | 'PAPER' | 'ESSAY' | 'BLOG' | 'MAGAZINE' | 'NEWSPAPER' | 'OTHER';

      // Extract URL with fallback
      const contentUrl = content.url ?? content.contentUrl;

      // Extract cover image with fallback
      const contentCoverImage = content.coverImage ?? content.thumbnailUrl;

      // Normalize domain
      const normalizedDomain = typeof content.domain === 'string' ?
        { id: '', name: content.domain } :
        content.domain ?? null;

      return toContentData(
        {
          id: content.id,
          title: content.title,
          type: finalType,
          description: content.description ?? null,
          url: contentUrl ?? null,
          coverImage: contentCoverImage ?? null,
          author: content.author ? { name: content.author.name, id: content.author.id ?? '' } : null,
          domain: normalizedDomain,
          readingTime: null,
          createdAt: content.createdAt ?? item.addedAt,
          updatedAt: item.addedAt,
        },
        {}
      );
    });

    return {
      success: true,
      data: { list: mappedList, items }
    };
  }

  static async addItemToList(listId: string, contentId: string): Promise<void> {
    await apiClient.addToList(listId, contentId);
  }

  static async removeItemFromList(listId: string, contentId: string): Promise<void> {
    await apiClient.removeFromList(listId, contentId);
  }
}
