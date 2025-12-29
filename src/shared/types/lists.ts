// Import Prisma-generated database model types
import type {
  Queue as PrismaQueue,
  QueueItem as PrismaQueueItem,
  List as PrismaList,
  ListItem as PrismaListItem,
  LibraryItem as PrismaLibraryItem,
  ReadingStatus
} from '@prisma/client';

// Reading list visibility types
export type ListVisibility = 'public' | 'private';

// Reading list item (database structure) - extends Prisma type
export interface ListItemDB extends Omit<PrismaListItem, 'addedAt'> {
  addedAt: string; // Convert Date to string for UI
  title?: string; // From content relation
  author?: string; // From content relation
  notes?: string;
}

// List item with flattened content structure (used in store/components)
export interface ListItem {
  // List item metadata
  id?: string; // Content ID as string
  listId?: string;
  contentId?: string;
  userId?: string;
  position?: string;
  addedAt?: string;
  notes?: string;
  // Content fields at top level (spread from content)
  title: string;
  description?: string;
  type?: string;
  url?: string;
  coverImage?: string;
  createdAt?: string;
  updatedAt?: string;
  author?: { id: string; name: string } | string;
  authors?: string[];
  domain?: { id: string; name: string };
  // Keep nested content reference
  content?: unknown;
}

// Reading list interface - extends Prisma type with UI fields
export interface List extends Omit<PrismaList, 'createdAt' | 'updatedAt' | 'deletedAt'> {
  createdAt: string; // Convert Date to string for UI
  itemCount?: number; // Computed field
  items?: ListItem[];
  // Backwards compatibility fields
  description?: string; // Not in DB schema, for UI only
  updatedAt?: string; // Not in DB schema, for UI only
  title?: string; // Alias for name
  visibility?: ListVisibility; // Derived from isPublic
  ownerId?: string; // Alias for userId
}

// Reading list interface
export interface ReadingList extends List {}

// Minimal reading list for displaying in lists
export interface ReadingListSummary {
  id: string;
  title: string;
  visibility: ListVisibility;
  itemCount: number;
}

// Queue types - extends Prisma type with UI fields
export interface Queue extends Omit<PrismaQueue, 'createdAt' | 'updatedAt' | 'deletedAt'> {
  createdAt: string; // Convert Date to string for UI
  description?: string;
  updatedAt?: string; // UI field
  itemCount?: number; // Computed field
  items?: QueueItem[];
  ownerId?: string; // Alias for userId (backward compatibility)
}

// Queue item (database structure) - extends Prisma type
export interface QueueItemDB extends Omit<PrismaQueueItem, 'addedAt'> {
  addedAt: string; // Convert Date to string for UI
  title?: string;
  author?: string;
  content?: {
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    coverImage?: string;
    createdAt: string;
    updatedAt: string;
    author?: { id: string; name: string };
    domain?: { id: string; name: string };
    firstCatalogUser?: { id: string; name: string; handle: string };
  };
}

// Queue item with flattened content structure (used in store/components)
export interface QueueItem {
  // Queue item metadata
  id?: string; // Content ID as string
  queueId?: string;
  contentId?: string;
  userId?: string;
  position?: string;
  addedAt?: string;
  // Content fields at top level (spread from content)
  title: string;
  description?: string;
  type?: string;
  url?: string;
  coverImage?: string;
  createdAt?: string;
  updatedAt?: string;
  author?: { id: string; name: string } | string;
  authors?: string[];
  domain?: { id: string; name: string };
  firstCatalogUser?: { id: string; name: string; handle: string };
  // Keep nested content reference
  content?: QueueItemDB['content'];
}

// Library types (database structure) - extends Prisma type
export interface LibraryItemDB extends Omit<PrismaLibraryItem, 'addedAt' | 'updatedAt' | 'createdAt' | 'progress' | 'startedAt' | 'completedAt'> {
  addedAt: string; // Convert Date to string for UI
  content?: {
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    createdAt: string;
    author?: { id: string; name: string };
    domain?: { id: string; name: string };
  };
}

// Library item with flattened content structure (used in store/components)
export interface LibraryItem extends Omit<LibraryItemDB, 'id'> {
  // Content fields at top level (spread from content)
  id: string; // Content ID as string
  title: string;
  description?: string;
  type: string;
  url?: string;
  createdAt?: string;
  updatedAt?: string;
  author?: { id: string; name: string };
  authors?: string[];
  domain?: { id: string; name: string };
  coverImage?: string;
  // Library metadata
  inLibrary?: boolean;
  libraryStatus?: LibraryStatus;
  addedToLibraryAt?: string;
  // Keep nested content reference for backward compatibility
  content?: LibraryItemDB['content'];
}

// Re-export Prisma ReadingStatus as LibraryStatus for backward compatibility
export type LibraryStatus = ReadingStatus;
