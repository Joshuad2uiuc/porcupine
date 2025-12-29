/**
 * Content UI/Display Types
 *
 * ARCHITECTURE:
 * - Database types: Import from @prisma/client (single source of truth)
 * - Validation types: Import from ~/shared/validation/schemas (Zod-inferred)
 * - UI types: Only define here if they're display-specific extensions
 *
 * This file should ONLY contain UI-specific type extensions, not duplicate
 * types that already exist in Prisma or Zod schemas.
 */

// ============================================================================
// IMPORTS FROM SINGLE SOURCES OF TRUTH
// ============================================================================

// Import Prisma-generated database types
import type {
  Content as PrismaContent,
  ContentType as PrismaContentType,
  ActionType as PrismaActionType,
  ReadingStatus
} from '@prisma/client';

// Re-export Prisma types for convenience
export type { PrismaContent, PrismaContentType, PrismaActionType, ReadingStatus };

// Import Zod-inferred types for API operations
import type {
  CreateContentInput,
  UpdateContentInput,
  ContentResponse,
  SearchInput,
  ExtractMetadataInput
} from '../validation/schemas';

// Re-export Zod types for convenience
export type {
  CreateContentInput,
  UpdateContentInput,
  ContentResponse,
  SearchInput,
  ExtractMetadataInput
};

// ============================================================================
// FRONTEND DISPLAY TYPES (lowercase for UI)
// ============================================================================

// Frontend uses lowercase, database uses uppercase
export type ContentType = 'article' | 'essay' | 'blog' | 'book' | 'paper' | 'magazine' | 'newspaper' | 'other';
export type InteractionType = 'read' | 'reading' | 'wrote' | 'published' | 'queued' | 'bought';

// Book-specific types
export type BookFormat = 'hardcover' | 'paperback' | 'ebook' | 'audiobook';

// Queue types
export type QueuePriority = 'high' | 'medium' | 'low';
export type QueuePosition = 'top' | 'end' | 'specific';

// ============================================================================
// UI-SPECIFIC TYPE EXTENSIONS
// ============================================================================
// These extend Prisma types with UI-specific fields (like Date → string conversions)

// Author representation in UI
export interface ContentAuthor {
  name: string;
  id?: string;
}

// Content data for UI display (extends Prisma Content with UI fields)
export interface ContentData {
  id: string;
  title: string;
  author?: ContentAuthor;
  authors?: string[];
  type: ContentType;

  // Core fields from schema
  description?: string;
  url?: string;
  coverImage?: string;
  readingTime?: number;
  pages?: number;
  domain?: string; // Readable domain name (e.g., "HarperCollins", "example.com")
  publishedDate?: Date | string; // Allow both for transition
  firstCatalogedBy?: string;

  // UI state fields (not in database)
  inLibrary: boolean;
  hasRead: boolean;
  wantToRead: boolean;
  readingStatus?: ReadingStatus | null;
}

// Simple content interface for basic operations
export interface SimpleContent {
  id: string;
  title: string;
  type: ContentType;
  url?: string;
  domain?: string;
  authors?: string[];
  publishedDate?: Date | string;
  readingTime?: number;
}

// Content item as displayed in feeds/posts (with denormalized data)
export interface ContentItem {
  id: string;
  contentId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  contentUrl: string;
  url?: string;
  coverImage?: string;
  contentType: ContentType;
  author: { name: string; id?: string };
  authors?: string[];
  publishedDate: Date | string;
  readingTime: number;
  pages?: number;
  savedDate: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  likes: number;
  views: number;
  isLiked: boolean;
  isBookmarked: boolean;
  type?: ContentType; // Alias for contentType for compatibility
  domain?: string;
}

// Post data (user action on content)
export interface PostData {
  id: string;
  user: UserInfo;
  content: ContentData;
  timestamp: string;
  createdAt?: string;
  interactionType: InteractionType;
  actionType?: InteractionType; // Alternative to interactionType
}

// User information for posts
export interface UserInfo {
  id: string;
  name: string;
  handle?: string;
  avatar?: string;
}

// ============================================================================
// FORM STATE (UI-specific)
// ============================================================================

// Form state for creating/editing content
export interface ContentFormState {
  url: string;
  contentType: ContentType;
  title: string;
  interactionType: InteractionType;

  // Content fields
  description: string;
  type: ContentType;
  coverImage: string;
  readingTime: number;
  pages: number;
  domainId: string;
  publishedDate: string; // Form uses string, converted to Date in API

  // Domain field
  domain: string;

  // Authors
  authors: string[];

  // Queue fields
  queueId: string;
  priority: QueuePriority | '';
  position: QueuePosition | '';
  positionIndex: number;
}

// ============================================================================
// LEGACY/COMPATIBILITY TYPES
// ============================================================================
// These exist for backward compatibility during migration

// Legacy stored content (used in some older components)
export interface StoredContent {
  id: string;
  title: string;
  author: { name: string; id?: string };
  authors?: string[];
  type: ContentType;
  contentType?: ContentType;
  contentUrl?: string;
  url?: string;
  coverImage?: string;
  thumbnailUrl?: string;
  domain: string;
  readingTime?: number;
  publishedDate: Date | string;
  firstCatalogedBy?: string;
  inLibrary?: boolean;
  hasRead?: boolean;
  wantToRead?: boolean;
  coverImageUrl?: string;
  status?: 'published' | 'draft' | 'private';
  rating?: number;
  sourcePublication?: string;
}

// Legacy base content interface
export interface ContentBase {
  url: string;
  contentType: ContentType;
  title: string;
  interactionType: InteractionType;
  domain: string;
  authors: string[];
  publicationDate?: string;
  readingTime?: number;
  subtitle?: string;
  headerImageUrl?: string;
  prcId?: string;
}

// Legacy book content
export interface BookContent extends ContentBase {
  contentType: 'book';
  pages?: number;
}

// Legacy paper content
export interface PaperContent extends ContentBase {
  contentType: 'paper';
}

// Legacy interaction types
export interface ReadInteraction {
  interactionType: 'read';
  rating?: number;
}

export interface QueueInteraction {
  interactionType: 'queued';
  queueId?: string;
  priority?: QueuePriority;
  position?: QueuePosition;
  positionIndex?: number;
}

// Legacy combined content type
export type Content =
  | (ContentBase & ReadInteraction)
  | (ContentBase & QueueInteraction)
  | (BookContent & ReadInteraction)
  | (BookContent & QueueInteraction)
  | (PaperContent & ReadInteraction)
  | (PaperContent & QueueInteraction)
  | ContentBase
  | BookContent
  | PaperContent;

// ============================================================================
// COMPONENT ACTION INTERFACES
// ============================================================================

export interface ContentActions {
  onRead?: (contentId: string) => void;
  onMarkAsRead?: (contentId: string, isRead: boolean) => void;
}

export interface PostActions {
  onShare?: (postId: string) => void;
}

// ============================================================================
// OTHER TYPES
// ============================================================================

// Reading queue
export interface ReadingQueue {
  id: string;
  name: string;
  items: string[]; // Content IDs
}

// Domain validation
export interface DomainValidationResult {
  isValid: boolean;
  isAllowlisted: boolean;
  domain: string;
  message?: string;
}

// Metadata extraction (extends Zod type with UI fields)
export interface MetadataExtractionResult {
  title?: string;
  authors?: string[];
  publishedDate?: string | Date;
  readingTime?: number;
  coverImage?: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Valid content type values (lowercase for UI)
const VALID_CONTENT_TYPES: ContentType[] = [
  'article', 'essay', 'blog', 'book', 'paper', 'magazine', 'newspaper', 'other'
];

// Valid interaction type values (lowercase for UI)
const VALID_INTERACTION_TYPES: InteractionType[] = [
  'read', 'reading', 'wrote', 'published', 'queued', 'bought'
];

/**
 * Type guard to validate if a string is a valid ContentType.
 * Use this instead of `as ContentType` casts for runtime safety.
 */
export function isContentType(value: unknown): value is ContentType {
  return typeof value === 'string' && VALID_CONTENT_TYPES.includes(value as ContentType);
}

/**
 * Type guard to validate if a string is a valid InteractionType.
 * Use this instead of `as InteractionType` casts for runtime safety.
 */
export function isInteractionType(value: unknown): value is InteractionType {
  return typeof value === 'string' && VALID_INTERACTION_TYPES.includes(value as InteractionType);
}

/**
 * Safely convert a Prisma ContentType (uppercase) to UI ContentType (lowercase).
 * Returns the converted type if valid, or 'article' as fallback.
 */
export function toContentType(value: string | null | undefined): ContentType {
  if (!value) {
    return 'article';
  }
  const lowercased = value.toLowerCase();
  return isContentType(lowercased) ? lowercased : 'article';
}

/**
 * Safely convert a Prisma ActionType (uppercase) to UI InteractionType (lowercase).
 * Returns the converted type if valid, or 'read' as fallback.
 */
export function toInteractionType(value: string | null | undefined): InteractionType {
  if (!value) {
    return 'read';
  }
  const lowercased = value.toLowerCase();
  return isInteractionType(lowercased) ? lowercased : 'read';
}

/**
 * Type guard to check if a ContentData-like object has the _originalPost property.
 * Use this instead of `as PostContentItem` casts.
 */
export function hasOriginalPost<T extends ContentData>(
  item: T
): item is T & { _originalPost: PostData } {
  // eslint-disable-next-line no-undefined
  return '_originalPost' in item && item._originalPost !== undefined;
}

// Convert between frontend (lowercase) and Prisma (uppercase) formats
export const contentTypeToSchema = (type: ContentType): PrismaContentType => {
  return type.toUpperCase() as PrismaContentType;
};

export const contentTypeFromSchema = (type: PrismaContentType): ContentType => {
  return type.toLowerCase() as ContentType;
};

export const actionTypeToSchema = (type: InteractionType): PrismaActionType => {
  return type.toUpperCase() as PrismaActionType;
};

export const actionTypeFromSchema = (type: PrismaActionType): InteractionType => {
  return type.toLowerCase() as InteractionType;
};

// ActionType to ReadingStatus mapping
export const ACTION_TO_STATUS_MAP: Record<PrismaActionType, ReadingStatus | null> = {
  READ: 'COMPLETED',
  READING: 'READING',
  QUEUED: null,
  WROTE: null,
  PUBLISHED: null,
  BOUGHT: null
};

// Helper functions
export const shouldSyncActionToStatus = (actionType: PrismaActionType): boolean => {
  // Use switch for type-safe access
  switch (actionType) {
    case 'READ':
    case 'READING':
      return true;
    case 'QUEUED':
    case 'WROTE':
    case 'PUBLISHED':
    case 'BOUGHT':
      return false;
    default:
      return false;
  }
};

export const getStatusFromAction = (actionType: PrismaActionType): ReadingStatus | null => {
  // Use switch for type-safe access
  switch (actionType) {
    case 'READ':
      return 'COMPLETED';
    case 'READING':
      return 'READING';
    case 'QUEUED':
    case 'WROTE':
    case 'PUBLISHED':
    case 'BOUGHT':
      return null;
    default:
      return null;
  }
};
