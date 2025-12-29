/**
 * Type-Safe API Client Types
 *
 * All API types are derived from Zod schemas for single source of truth.
 * This ensures frontend and backend always agree on data shapes.
 *
 * Type Flow:
 * Prisma Schema → Prisma Types → Zod Schemas → API Types → Frontend/Backend
 */

import type * as auth from '../validation/schemas/auth.schemas';
import type * as common from '../validation/schemas/common.schemas';
import type * as content from '../validation/schemas/content.schemas';
import type * as domain from '../validation/schemas/domain.schemas';
import type * as library from '../validation/schemas/library.schemas';
import type * as list from '../validation/schemas/list.schemas';
import type * as post from '../validation/schemas/post.schemas';
import type * as queue from '../validation/schemas/queue.schemas';
import type * as user from '../validation/schemas/user.schemas';

/**
 * Namespace organization for API types
 *
 * Usage:
 * ```ts
 * const loginData: API.Auth.LoginRequest = { email: '...', password: '...' }
 * const response: API.Auth.LoginResponse = await fetch(...)
 * ```
 */
export namespace API {
  // ============================================================================
  // Auth
  // ============================================================================
  export namespace Auth {
    export type LoginRequest = auth.LoginInput
    export type LoginResponse = auth.LoginResponse

    export type RegisterRequest = auth.RegisterInput
    export type RegisterResponse = auth.RegisterResponse

    export type ForgotPasswordRequest = auth.ForgotPasswordInput
    export type ForgotPasswordResponse = auth.ForgotPasswordResponse

    export type ResetPasswordRequest = auth.ResetPasswordInput

    export type ChangePasswordRequest = auth.ChangePasswordInput

    export type MagicLinkRequest = auth.MagicLinkInput
    export type MagicLinkResponse = auth.MagicLinkResponse
  }

  // ============================================================================
  // Content
  // ============================================================================
  export namespace Content {
    export type CreateRequest = content.CreateContentInput
    export type UpdateRequest = content.UpdateContentInput
    export type ImportRequest = content.ImportContentInput

    export type Response = content.ContentResponse
    export type CatalogResponse = content.CatalogResponse
    export type ImportResponse = content.ImportResponse

    export type SearchQuery = content.SearchInput
    export type ExtractMetadataRequest = content.ExtractMetadataInput
  }

  // ============================================================================
  // Posts
  // ============================================================================
  export namespace Post {
    export type CreateRequest = post.CreatePostInput
    export type UpdateRequest = post.UpdatePostInput

    export type Response = post.PostResponse
    export type CreateResponse = post.CreatePostResponse
  }

  // ============================================================================
  // Queue
  // ============================================================================
  // NOTE: Queue CRUD removed - each user has ONE queue managed by the system
  export namespace Queue {
    export type AddItemRequest = queue.AddToQueueInput

    export type Response = queue.QueueResponse
    export type ItemResponse = queue.QueueItemResponse
  }

  // ============================================================================
  // Library
  // ============================================================================
  export namespace Library {
    export type AddItemRequest = library.AddToLibraryInput
    export type UpdateItemRequest = library.UpdateLibraryItemInput
    export type QueryParams = library.LibraryQueryInput

    export type ItemResponse = library.LibraryItemResponse
  }

  // ============================================================================
  // Lists
  // ============================================================================
  export namespace List {
    export type CreateRequest = list.CreateListInput
    export type UpdateRequest = list.UpdateListInput
    export type AddItemRequest = list.AddToListInput

    export type Response = list.ListResponse
    export type ItemResponse = list.ListItemResponse
  }

  // ============================================================================
  // Domain
  // ============================================================================
  export namespace Domain {
    export type CreateRequest = domain.CreateDomainInput
    export type UpdateRequest = domain.UpdateDomainInput

    export type Response = domain.DomainResponse
  }

  // ============================================================================
  // User
  // ============================================================================
  export namespace User {
    export type UpdateRequest = user.UpdateUserInput
    export type UpdateRoleRequest = user.UpdateUserRoleInput
    export type CreateInvitationRequest = user.CreateInvitationInput

    export type Response = user.UserResponse
    export type ProfileResponse = user.UserProfileResponse
  }

  // ============================================================================
  // Common
  // ============================================================================
  export namespace Common {
    export type ErrorResponse = common.ApiErrorResponse
    export type SuccessResponse = common.SuccessResponse
    export type PaginationParams = common.PaginationInput
    export type FeedQueryParams = common.FeedQueryInput
  }
}

// ============================================================================
// Convenience Re-exports
// ============================================================================

// Re-export for easier imports
export type ApiErrorResponse = API.Common.ErrorResponse
export type ApiSuccessResponse = API.Common.SuccessResponse

// User type (commonly used)
export type User = user.UserResponse

