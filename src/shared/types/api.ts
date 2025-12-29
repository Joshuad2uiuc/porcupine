/**
 * API Utility Type Definitions
 *
 * This file contains ONLY utility types for API responses, errors, and route handling.
 * For request/response validation types, use Zod schemas from ~/shared/validation/schemas
 *
 * MIGRATION NOTE: This file was cleaned up to remove duplicate types that existed
 * in both manual definitions and Zod schemas. Now Zod schemas are the single source
 * of truth for all request/response types.
 */

// ============================================================================
// BASE API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
  status: number;
  timestamp: string;
}

export interface ApiResponseWrapper<T> {
  data: T;
  meta?: {
    timestamp?: string;
    requestId?: string;
  };
}

export interface ApiSuccessResponse {
  success: boolean;
  message: string;
}

export interface ApiMutationResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Standard API Response Wrappers
export interface ApiResponseSuccess<T = unknown> {
  data?: T;
  message?: string;
  status: number;
  timestamp: string;
}

export interface ApiResponseError {
  error: string;
  message?: string;
  status: number;
  timestamp: string;
  code?: string;
  messageType?: 'error' | 'warning';
  details?: Record<string, unknown>;
}

// ============================================================================
// API ERROR TYPES
// ============================================================================

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: Record<string, unknown>;
  field?: string; // For validation errors
}

export interface ValidationError extends ApiError {
  field: string;
  value?: unknown;
  constraints: string[];
}

// ============================================================================
// HTTP & REQUEST TYPES
// ============================================================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestConfig {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
  retries?: number;
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

export const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
  );
};

export const isValidationError = (error: unknown): error is ValidationError => {
  return (
    isApiError(error) &&
    'field' in error &&
    'constraints' in error &&
    Array.isArray((error as { constraints?: unknown }).constraints)
  );
};

// ============================================================================
// ROUTE HANDLER TYPES
// ============================================================================

export type RouteHandler = (event: { request: Request }) => Promise<Response>;

export type RouteHandlerWithParams<TParams = Record<string, string>> = (event: {
  request: Request;
  params: TParams
}) => Promise<Response>;

// Enhanced route handlers that leverage global middleware typing
export type AuthenticatedRouteHandler = (event: {
  request: Request;
  locals: { user: User }; // Required user from middleware
}) => Promise<Response>;

export type AuthenticatedRouteHandlerWithParams<TParams = Record<string, string>> = (event: {
  request: Request;
  params: TParams;
  locals: { user: User }; // Required user from middleware
}) => Promise<Response>;

export type OptionalAuthRouteHandler = (event: {
  request: Request;
  locals: { user?: User }; // Optional user from middleware
}) => Promise<Response>;

export type OptionalAuthRouteHandlerWithParams<TParams = Record<string, string>> = (event: {
  request: Request;
  params: TParams;
  locals: { user?: User }; // Optional user from middleware
}) => Promise<Response>;

// ============================================================================
// ROUTE RESPONSE TYPES
// ============================================================================
// These define the shape of API responses (what the backend returns)
// For request types (what clients send), use Zod schemas from ~/shared/validation/schemas

// Auth Route Responses
export interface LoginRouteResponse {
  user: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
  };
}

export interface RegisterRouteResponse {
  user: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
    type?: string;
  };
}

// Content Route Response
export interface ContentCreateRouteResponse {
  content: {
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    createdAt: string;
    updatedAt: string;
    domainId?: string;
    authorId?: string;
  };
  post: {
    id: string;
    userId: string;
    contentId: string;
    actionType: string;
    createdAt: string;
  };
  statusSync: {
    action: string;
  };
}

// Search Route Response
export interface SearchRouteResponse {
  contentResults: Array<{
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    coverImage?: string;
    author?: { name: string; id?: string };
    domainName?: string;
    publishedDate?: string | Date;
    createdAt: string;
    updatedAt: string;
  }>;
  userResults: Array<{
    id: string;
    name?: string;
    handle: string;
    email?: string;
    avatar?: string;
    joinDate?: string;
    following?: number;
    followers?: number;
    displayName?: string;
    isFollowing?: boolean;
  }>;
  contentTotal: number;
  userTotal: number;
  total: number;
  query: string;
  type: string;
  results: unknown[]; // Legacy support
}

// Admin Route Response
export interface CreateAdminUserResponse {
  user?: {
    id: string;
    email: string;
    name: string;
    handle: string;
    role: string;
  };
  message: string;
  tempPassword?: string;
  inviteLink?: string;
  emailPreviewUrl?: string;
  expiresAt?: string;
  emailError?: string;
}

// ============================================================================
// ROUTE PARAMS TYPES
// ============================================================================
// These define the shape of route parameters (from URL paths)

export interface ContentRouteParams {
  id: string;
}

export interface QueueRouteParams {
  id: string;
}

export interface QueueItemsRouteParams {
  id: string;
}

export interface ListRouteParams {
  listId: string;
}

export interface ListItemsRouteParams {
  listId: string;
  contentId?: string;
}

export interface UserRouteParams {
  userId: string;
  [key: string]: string;
}

export interface UserFollowRouteParams {
  userId: string;
}

export interface LibraryItemsRouteParams {
  contentId?: string;
}

export interface PostRouteParams {
  id: string;
}

export interface DomainRouteParams {
  id: string;
}

export interface AdminUserRouteParams {
  userId: string;
}

// ============================================================================
// LEGACY TYPES (Deprecated - use Zod schemas instead)
// ============================================================================
// These are kept temporarily for backward compatibility
// TODO: Remove after full migration to Zod types

/**
 * @deprecated Use PostResponse from ~/shared/validation/schemas instead
 */
export interface Post {
  id: string;
  userId: string;
  contentId: string;
  actionType: 'read' | 'reading' | 'queued' | 'wrote' | 'published' | 'bought';
  note?: string;
  createdAt: string;
}

/**
 * @deprecated Use type from Zod schemas instead
 */
export interface SearchFilters {
  type?: string;
  domain?: string;
  dateRange?: string;
}

/**
 * @deprecated Use generic SearchResponse or Zod schemas instead
 */
export interface SearchResponse<T = unknown> {
  results: T[];
  total: number;
  query: string;
  filters?: SearchFilters;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export const createApiError = (message: string, status: number = 500, code?: string): ApiResponseError => ({
  error: message,
  status,
  timestamp: new Date().toISOString(),
  ...(code && { code })
});

export const createApiSuccess = <T>(data: T, message?: string, status: number = 200): ApiResponseSuccess<T> => ({
  data,
  status,
  timestamp: new Date().toISOString(),
  ...(message && { message })
});

// ============================================================================
// IMPORTED TYPES
// ============================================================================
// Import types from their canonical source

import type { User } from '@prisma/client';

import type { CreateContentInput } from '../validation/schemas';

// Type alias for backward compatibility
export type ContentCreateRouteRequest = CreateContentInput;

// ============================================================================
// MIGRATION GUIDE
// ============================================================================
/**
 * For request validation types, import from Zod schemas:
 *
 * OLD (removed):
 *   import type { LoginRequest, CreateContentRequest } from '~/shared/types/api'
 *
 * NEW (use Zod types):
 *   import type { LoginInput, CreateContentInput } from '~/shared/validation/schemas'
 *
 * Available Zod-inferred types:
 * - Auth: LoginInput, RegisterInput, ForgotPasswordInput, ResetPasswordInput, ChangePasswordInput
 * - Content: CreateContentInput, UpdateContentInput, ImportContentInput
 * - Post: CreatePostInput, UpdatePostInput, PostResponse
 * - Queue: AddToQueueInput, MoveQueueItemInput, QueueResponse (Note: Queue CRUD removed - single queue per user)
 * - List: CreateListInput, UpdateListInput, AddToListInput, ListResponse
 * - Library: AddToLibraryInput, UpdateLibraryItemInput, LibraryItemResponse
 * - User: UpdateUserInput, UpdateUserRoleInput, CreateInvitationInput, UserResponse
 * - Domain: CreateDomainInput, UpdateDomainInput, DomainResponse
 *
 * See ~/shared/validation/schemas/ for all available types
 */
