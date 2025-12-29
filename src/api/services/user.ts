// User Service
import type { User } from '@prisma/client';

import type {
  Post,
  Queue,
  QueueItem,
  LibraryItem,
  List,
  ListItem,
  ContentItem,
  CreateAdminUserResponse,
  ApiSuccessResponse,
} from '../../shared/types';
import type { UpdateUserInput } from '../../shared/validation/schemas';
import { BaseApiService } from '../base';

// User-specific response types
export interface UserProfileResponse extends User {
  bio?: string;
  location?: string;
  website?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isFollowing?: boolean;
  isOwnProfile?: boolean;
}

export interface UserLibraryResponse {
  id: string;
  userId: string;
  stats: {
    totalItems: number;
    totalBooks: number;
    reading: number;
    completed: number;
    partiallyRead: number;
  };
}

export interface UserReadingHistoryItem {
  id: string;
  contentId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  content?: ContentItem;
}

export interface UserReadingHistoryResponse {
  readingHistory: UserReadingHistoryItem[];
  total: number;
  hasMore: boolean;
}

export interface FollowResponse extends ApiSuccessResponse {
  followerCount: number;
  followingCount: number;
}

// Admin-specific response types
export interface AdminUserResponse {
  user: User & {
    role: string;
    createdAt: string;
    lastLogin?: string;
  };
}

export interface AdminUsersListResponse {
  users: Array<User & {
    role: string;
    createdAt: string;
    lastLogin?: string;
  }>;
}

export interface AdminUpdateUserResponse {
  user: User & { role: string };
  message: string;
}

// Search-specific response types
export interface GlobalSearchResponse {
  contentResults?: Array<{
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    coverImage?: string;
    author?: { name: string; id?: string } | string;
    domainName?: string;
    domain?: string;
    publishedDate?: string;
    createdAt?: string;
    updatedAt?: string;
  }>;
  userResults?: Array<{
    id: string;
    handle: string;
    displayName: string;
    joinDate: string;
    followingCount: number;
    followersCount: number;
    avatar?: string;
    isFollowing?: boolean;
  }>;
  contentTotal?: number;
  userTotal?: number;
  total?: number;
  query?: string;
  type?: string;
  // Legacy support
  results?: Array<ContentItem | User>;
  filters?: Record<string, string>;
}

// Stats-specific response types
export interface GlobalStatsResponse {
  overview: {
    totalUsers: number;
    totalContent: number;
    totalPosts: number;
    totalLists: number;
    totalQueues: number;
    totalDomains: number;
    totalSessions: number;
    recentContent: number;
    activeUsers: number;
  };
  contentByType: Array<{ type: string; count: number }>;
  usersByRole: Array<{ role: string; count: number }>;
  topDomains: Array<{ name: string; count: number; isBlocked: boolean }>;
}

export class UserService extends BaseApiService {
  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<UserProfileResponse> {
    const response = await this.request<{ profile: UserProfileResponse }>(`/users/${userId}`);
    return response.profile;
  }

  /**
   * Update current user's profile
   */
  async updateProfile(data: UpdateUserInput): Promise<User> {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get user posts
   */
  async getPosts(userId: string): Promise<ApiSuccessResponse & { data: Post[] }> {
    return this.request<ApiSuccessResponse & { data: Post[] }>(`/users/${userId}/posts`);
  }

  /**
   * Get user reading history
   */
  async getReadingHistory(userId: string, options?: {
    limit?: number;
    offset?: number;
    status?: string;
  }): Promise<UserReadingHistoryResponse> {
    const params = this.buildQueryString({
      limit: options?.limit,
      offset: options?.offset,
      status: options?.status,
    });
    return this.request(`/users/${userId}/reading-history${params}`);
  }

  /**
   * Follow a user
   */
  async follow(userId: string): Promise<FollowResponse> {
    return this.request(`/users/${userId}/follow`, {
      method: 'POST'
    });
  }

  /**
   * Unfollow a user
   */
  async unfollow(userId: string): Promise<FollowResponse> {
    return this.request(`/users/${userId}/unfollow`, {
      method: 'POST'
    });
  }

  /**
   * Get user's queues
   */
  async getQueues(userId: string): Promise<Queue[]> {
    return this.request(`/users/${userId}/queues`);
  }

  /**
   * Get specific user queue
   */
  async getQueue(userId: string, queueId: string): Promise<Queue> {
    return this.request(`/users/${userId}/queues/${queueId}`);
  }

  /**
   * Get user queue items
   */
  async getQueueItems(userId: string, queueId: string): Promise<QueueItem[]> {
    return this.request(`/users/${userId}/queues/${queueId}/items`);
  }

  /**
   * Get user's library
   */
  async getLibrary(userId: string): Promise<UserLibraryResponse> {
    return this.request(`/users/${userId}/library`);
  }

  /**
   * Get user library items
   */
  async getLibraryItems(userId: string): Promise<LibraryItem[]> {
    return this.request(`/users/${userId}/library/items`);
  }

  /**
   * Get user's currently reading content
   * Returns statuses in same format as /api/my/content-status
   */
  async getCurrentlyReading(userId: string): Promise<{ statuses: UserReadingHistoryItem[]; total: number }> {
    return this.request(`/users/${userId}/currently-reading`);
  }

  /**
   * Get user's lists
   */
  async getLists(userId: string): Promise<List[]> {
    return this.request(`/users/${userId}/lists`);
  }

  /**
   * Get user list items
   */
  async getListItems(userId: string, listId: string): Promise<ListItem[]> {
    return this.request(`/users/${userId}/lists/${listId}/items`);
  }
}

/**
 * Admin Service for user management
 */
export class AdminService extends BaseApiService {
  /**
   * Get all users (admin only)
   */
  async getUsers(): Promise<AdminUsersListResponse> {
    return this.request('/admin/users');
  }

  /**
   * Get user by ID (admin only)
   */
  async getUser(userId: string): Promise<AdminUserResponse> {
    return this.request(`/admin/users/${userId}`);
  }

  /**
   * Create user (admin only)
   */
  async createUser(userData: {
    email: string;
    name: string;
    handle: string;
    role: string;
  }): Promise<CreateAdminUserResponse> {
    return this.request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  /**
   * Update user (admin only)
   */
  async updateUser(userId: string, userData: {
    name?: string;
    handle?: string;
    role?: string;
  }): Promise<AdminUpdateUserResponse> {
    return this.request(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(userData)
    });
  }

  /**
   * Delete user (admin only)
   */
  async deleteUser(userId: string): Promise<ApiSuccessResponse> {
    return this.request(`/admin/users/${userId}`, {
      method: 'DELETE'
    });
  }
}

/**
 * Search Service
 */
export class SearchService extends BaseApiService {
  /**
   * Global search across content and users
   */
  async search(query: string, type: string = 'all', filters?: Record<string, string>): Promise<GlobalSearchResponse> {
    const params = new URLSearchParams({ q: query, type });

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });
    }

    return this.request<GlobalSearchResponse>(`/search?${params}`);
  }
}

/**
 * Stats Service
 */
export class StatsService extends BaseApiService {
  /**
   * Get global statistics
   */
  async get(): Promise<GlobalStatsResponse> {
    return this.request('/stats');
  }
}

