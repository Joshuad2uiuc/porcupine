// List Service
import type {
  List,
  ListItem,
  ApiSuccessResponse,
} from '../../shared/types';
import type { CreateListInput, UpdateListInput } from '../../shared/validation/schemas';
import { BaseApiService } from '../base';

export class ListService extends BaseApiService {
  /**
   * Get all lists for the current user
   */
  async getAll(): Promise<List[]> {
    return this.request('/lists');
  }

  /**
   * Get list by ID
   * Note: The API returns a wrapped response { data, status, timestamp }
   * so we need to unwrap it
   */
  async get(listId: string): Promise<List & { items?: ListItem[] }> {
    const response = await this.request<{ data: List & { items?: ListItem[] } }>(`/lists/${listId}`);
    return response.data;
  }

  /**
   * Create a new list
   */
  async create(data: CreateListInput): Promise<List> {
    return this.request('/lists', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update list
   * Note: The API returns a wrapped response { data, status, timestamp }
   * so we need to unwrap it
   */
  async update(listId: string, data: Partial<UpdateListInput>): Promise<List & { items?: ListItem[] }> {
    const response = await this.request<{ data: List & { items?: ListItem[] } }>(`/lists/${listId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  /**
   * Delete list
   */
  async delete(listId: string): Promise<void> {
    return this.request(`/lists/${listId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Add item to list
   */
  async addItem(listId: string, contentId: string): Promise<ListItem> {
    return this.request(`/lists/${listId}/items`, {
      method: 'POST',
      body: JSON.stringify({ contentId }),
    });
  }

  /**
   * Remove item from list
   */
  async removeItem(listId: string, contentId: string): Promise<void> {
    return this.request(`/lists/${listId}/items/${contentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Reorder list item (up/down)
   */
  async reorderItem(listId: string, contentId: string, direction: 'up' | 'down'): Promise<ApiSuccessResponse> {
    return this.request(`/lists/${listId}/items`, {
      method: 'PATCH',
      body: JSON.stringify({ contentId, direction }),
    });
  }

  /**
   * Reorder list item by index (for drag and drop)
   */
  async reorderItemByIndex(
    listId: string,
    contentId: string,
    fromIndex: number,
    toIndex: number
  ): Promise<ApiSuccessResponse> {
    return this.request(`/lists/${listId}/items`, {
      method: 'PATCH',
      body: JSON.stringify({ contentId, fromIndex, toIndex, action: 'reorder' }),
    });
  }
}

