// Library Service
import type { LibraryItem } from '../../shared/types';
import type { Result } from '../../shared/types/utility';
import { BaseApiService } from '../base';

// Response types matching the API
interface LibraryStats {
  totalItems: number;
  reading: number;
  completed: number;
  toRead: number;
}

interface MyLibraryResponse {
  items: LibraryItem[];
  stats: LibraryStats;
}

export class LibraryService extends BaseApiService {
  /**
   * Get current user's library
   */
  async get(): Promise<MyLibraryResponse> {
    return this.request('/my/library');
  }

  /**
   * Add item to library
   * Note: Library is just for saving items. Reading status is separate (use updateContentStatus instead)
   */
  async addItem(contentId: string): Promise<LibraryItem> {
    return this.request('/my/library/items', {
      method: 'POST',
      body: JSON.stringify({ contentId }), // No status - library and reading status are separate
    });
  }

  /**
   * Remove item from library
   */
  async removeItem(contentId: string): Promise<void> {
    return this.request(`/my/library/items/${contentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Update reading status
   * Note: This updates UserContentStatus table, not LibraryItem
   */
  async updateReadingStatus(contentId: string, status: string): Promise<{ success: boolean; readingStatus: string }> {
    return this.request(`/my/library/items/${contentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }), // Field name should be 'status', not 'readingStatus'
    });
  }

  /**
   * Get user content status (reading progress tracking)
   */
  async getContentStatus(contentId: string): Promise<{
    status: string;
    exists: boolean;
    createdAt?: string;
    updatedAt?: string;
  }> {
    return this.request(`/my/content-status/${contentId}`);
  }

  /**
   * Update user content status
   */
  async updateContentStatus(
    contentId: string,
    status: string
  ): Promise<{
    success: boolean;
    status: string;
    createdAt: string;
    updatedAt: string;
  }> {
    return this.request(`/my/content-status/${contentId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  /**
   * Delete user content status
   */
  async deleteContentStatus(contentId: string): Promise<{ success: boolean; status: string }> {
    return this.request(`/my/content-status/${contentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Get all user content statuses
   */
  async getAllContentStatuses(status?: string, limit?: number, offset?: number): Promise<{
    statuses: Array<{
      status: string;
      createdAt: string;
      updatedAt: string;
      content: {
        id: string;
        title: string;
        url: string;
        description?: string;
        coverImage?: string;
        publishedDate?: string;
        readingTime?: number;
        type: string;
        author?: { id: string; name: string; handle: string };
        domain?: { id: string; name: string; isBlocked: boolean };
      };
    }>;
    total: number;
  }> {
    const params = this.buildQueryString({ status, limit, offset });
    return this.request(`/my/content-status${params}`);
  }

  /**
   * Import bulk content
   */
  async importBulk(fileContent: string, contentType: string): Promise<{
    summary: { processed: number; failed: number };
    errors?: string[];
  }> {
    return this.request('/import/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': contentType
      },
      body: fileContent
    });
  }

  /**
   * Export library
   */
  async export(format: 'json' | 'csv'): Promise<Result<Blob, Error>> {
    // Fetch may throw - let it bubble up, convert to Result at call site if needed
    const response = await fetch(`${this.baseURL}/export/library?format=${format}`, {
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    if (!response.ok) {
      return {
        success: false,
        error: new Error(`Export failed: ${response.statusText}`)
      };
    }

    // blob() may throw - let it bubble up
    const blob = await response.blob();

    return {
      success: true,
      data: blob
    };
  }
}

