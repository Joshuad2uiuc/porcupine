/**
 * Type-Safe API Client
 *
 * Provides type-safe wrappers for API calls.
 * All types are derived from Zod schemas ensuring single source of truth.
 *
 * Usage:
 * ```ts
 * import { apiClient } from '~/shared/api/client-types'
 *
 * // Fully typed request and response
 * const user = await apiClient.auth.login({ email: '...', password: '...' })
 * // user is typed as LoginResponse
 * ```
 */

import type { Result } from '../types/utility';

import type { API } from './types';

// ============================================================================
// Base Fetch Wrapper
// ============================================================================

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchAPI<TResponse>(
  endpoint: string,
  options: RequestInit = {}
): Promise<Result<TResponse, ApiError>> {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }).catch((error) => {
    return {
      success: false,
      error: new ApiError(
        error instanceof Error ?
          error.message :
          'Network error occurred',
        0,
        'NETWORK_ERROR'
      ),
    };
  });

  // Check if response is an error result from the catch above
  if (typeof response !== 'object' || !('ok' in response)) {
    return response as Result<TResponse, ApiError>;
  }

  const data: unknown = await (response).json().catch(() => {
    return {
      success: false,
      error: new ApiError('Failed to parse response', 0, 'PARSE_ERROR'),
    };
  });

  // Check if data is an error result from the catch above
  if (
    data &&
    typeof data === 'object' &&
    'success' in data &&
    !data.success
  ) {
    return data as Result<TResponse, ApiError>;
  }

  if (!(response).ok) {
    const errorData = data as {
      error?: string;
      code?: string;
      details?: Record<string, unknown>;
    };
    return {
      success: false,
      error: new ApiError(
        errorData.error ?? 'API request failed',
        (response).status,
        errorData.code,
        errorData.details
      ),
    };
  }

  return {
    success: true,
    data: data as TResponse,
  };
}

// ============================================================================
// Type-Safe API Client
// ============================================================================

/**
 * Type-safe API client with full TypeScript support
 * All request/response types derived from Zod schemas
 */
export const apiClient = {
  // Auth
  auth: {
    login: (data: API.Auth.LoginRequest) =>
      fetchAPI<API.Auth.LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    register: (data: API.Auth.RegisterRequest) =>
      fetchAPI<API.Auth.RegisterResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    forgotPassword: (data: API.Auth.ForgotPasswordRequest) =>
      fetchAPI<API.Auth.ForgotPasswordResponse>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    resetPassword: (token: string, data: API.Auth.ResetPasswordRequest) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/auth/reset-password/${token}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    changePassword: (data: API.Auth.ChangePasswordRequest) =>
      fetchAPI<API.Common.SuccessResponse>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    magicLink: (data: API.Auth.MagicLinkRequest) =>
      fetchAPI<API.Auth.MagicLinkResponse>('/api/auth/magic-link', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    logout: () =>
      fetchAPI<API.Common.SuccessResponse>('/api/auth/logout', {
        method: 'POST',
      }),

    getCurrentUser: () =>
      fetchAPI<API.User.Response>('/api/auth/current'),
  },

  // Content
  content: {
    create: (data: API.Content.CreateRequest) =>
      fetchAPI<API.Content.CatalogResponse>('/api/content/catalog', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    get: (id: string) =>
      fetchAPI<API.Content.Response>(`/api/content/${id}`),

    update: (id: string, data: API.Content.UpdateRequest) =>
      fetchAPI<API.Content.Response>(`/api/content/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/content/${id}`, {
        method: 'DELETE',
      }),

    import: (data: API.Content.ImportRequest) =>
      fetchAPI<API.Content.ImportResponse>('/api/content/import', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    search: (params: API.Content.SearchQuery) =>
      fetchAPI<API.Content.Response[]>(
        `/api/search?${new URLSearchParams(params as Record<string, string>)}`
      ),

    extractMetadata: (data: API.Content.ExtractMetadataRequest) =>
      fetchAPI<{ metadata: unknown }>('/api/extract-metadata', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  // Posts
  posts: {
    create: (data: API.Post.CreateRequest) =>
      fetchAPI<API.Post.CreateResponse>('/api/posts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: number, data: API.Post.UpdateRequest) =>
      fetchAPI<API.Post.Response>(`/api/posts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    delete: (id: number) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/posts/${id}`, {
        method: 'DELETE',
      }),
  },

  // Queue
  // NOTE: Queue CRUD removed - each user has ONE queue managed by the system
  queue: {
    addItem: (id: string, data: API.Queue.AddItemRequest) =>
      fetchAPI<API.Queue.ItemResponse>(`/api/queue/${id}/items`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    removeItem: (queueId: string, contentId: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/queue/${queueId}/items/${contentId}`, {
        method: 'DELETE',
      }),
  },

  // Library
  library: {
    get: (params?: API.Library.QueryParams) => {
      let queryString = '';
      if (params) {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, val]) => {
          queryParams.set(key, String(val));
        });
        queryString = `?${queryParams.toString()}`;
      }
      return fetchAPI<{ items: API.Library.ItemResponse[]; pagination: unknown }>(`/api/library${queryString}`);
    },

    addItem: (data: API.Library.AddItemRequest) =>
      fetchAPI<API.Library.ItemResponse>('/api/my/library/items', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    updateItem: (
      contentId: string,
      data: API.Library.UpdateItemRequest
    ) =>
      fetchAPI<{
        success: boolean;
        readingStatus: string;
        updatedItem?: unknown;
      }>(`/api/my/library/items/${contentId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    removeItem: (contentId: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/my/library/items/${contentId}`, {
        method: 'DELETE',
      }),
  },

  // Lists
  lists: {
    getAll: () =>
      fetchAPI<API.List.Response[]>('/api/lists'),

    create: (data: API.List.CreateRequest) =>
      fetchAPI<API.List.Response>('/api/lists', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    get: (id: string) =>
      fetchAPI<API.List.Response>(`/api/lists/${id}`),

    update: (id: string, data: API.List.UpdateRequest) =>
      fetchAPI<API.List.Response>(`/api/lists/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/lists/${id}`, {
        method: 'DELETE',
      }),

    addItem: (id: string, data: API.List.AddItemRequest) =>
      fetchAPI<API.List.ItemResponse>(`/api/lists/${id}/items`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    removeItem: (listId: string, contentId: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/lists/${listId}/items/${contentId}`, {
        method: 'DELETE',
      }),
  },

  // Domains (Admin)
  domains: {
    list: (search?: string) =>
      fetchAPI<API.Domain.Response[]>(
        `/api/domains${search ? `?search=${search}` : ''}`
      ),

    create: (data: API.Domain.CreateRequest) =>
      fetchAPI<API.Domain.Response>('/api/domains', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: API.Domain.UpdateRequest) =>
      fetchAPI<API.Domain.Response>(`/api/domains/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/domains/${id}`, {
        method: 'DELETE',
      }),
  },

  // Users
  user: {
    getProfile: (userId: string) =>
      fetchAPI<API.User.ProfileResponse>(`/api/users/${userId}`),

    updateProfile: (data: API.User.UpdateRequest) =>
      fetchAPI<API.User.Response>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    follow: (userId: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/users/${userId}/follow`, {
        method: 'POST',
      }),

    unfollow: (userId: string) =>
      fetchAPI<API.Common.SuccessResponse>(`/api/users/${userId}/unfollow`, {
        method: 'POST',
      }),
  },

  // Admin
  admin: {
    users: {
      list: () =>
        fetchAPI<{ users: API.User.Response[] }>('/api/admin/users'),

      get: (userId: string) =>
        fetchAPI<API.User.Response>(`/api/admin/users/${userId}`),

    updateRole: (
      userId: string,
      data: API.User.UpdateRoleRequest
    ) =>
      fetchAPI<{ user: API.User.Response; message: string }>(
        `/api/admin/users/${userId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(data),
        }
      ),

      delete: (userId: string) =>
        fetchAPI<API.Common.SuccessResponse>(`/api/admin/users/${userId}`, {
          method: 'DELETE',
        }),
    },
  },
};

// ============================================================================
// Convenience Exports
// ============================================================================

export type { API };

// Re-export common types for convenience
export type { User } from './types';
export type { ApiErrorResponse, ApiSuccessResponse } from './types';

