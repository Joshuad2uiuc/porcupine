/**
 * Global State Management Types
 *
 * This file contains types for state management patterns used across the application.
 */

// Generic State Types
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T = unknown> {
  data: T | null;
  loading: LoadingState;
  error: string | null;
  lastUpdated: Date | null;
}

export interface PaginatedState<T = unknown> extends AsyncState<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Form State Types
export interface FormState<T = Record<string, unknown>> {
  data: T;
  errors: Partial<Record<keyof T, string>>;
  isSubmitting: boolean;
  isDirty: boolean;
  isValid: boolean;
  touched: Partial<Record<keyof T, boolean>>;
}

export interface FormField<T = unknown> {
  value: T;
  error?: string;
  touched: boolean;
  required: boolean;
  validator?: (value: T) => string | null;
}

// Modal State Types
export interface ModalState {
  isOpen: boolean;
  data?: unknown;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closable?: boolean;
}

// Filter State Types
export interface FilterState<T = Record<string, unknown>> {
  filters: T;
  activeCount: number;
  isApplied: boolean;
}

// Sort State Types
export interface SortState<T extends string = string> {
  sortBy: T;
  sortOrder: 'asc' | 'desc';
}

// Search State Types
export interface SearchState {
  query: string;
  isSearching: boolean;
  results: unknown[];
  hasResults: boolean;
  recentSearches: string[];
}

// UI State Types
export interface UIState {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  isMobileLayout: boolean;
  notifications: NotificationState[];
  activeModal: string | null;
  isOnline: boolean;
}

export interface NotificationState {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    handler: () => void;
  };
}

// Auth State Types (Enhanced from AuthContext)
export interface AuthState {
  user: UserData | null;
  status: 'idle' | 'loading' | 'authenticating' | 'refreshing' | 'error';
  error: string | null;
  lastActivity: Date | null;
  sessionExpiresAt: Date | null;
  permissions: string[];
}

interface UserData {
  id: string;
  name: string;
  email?: string;
  handle?: string;
  avatar?: string;
}

// Content State Types
export interface ContentState extends AsyncState<SimpleContent[]> {
  filters: {
    type?: ContentType;
    author?: string;
    domain?: string;
    dateRange?: [Date, Date];
  };
  sort: SortState<'title' | 'createdAt' | 'publishedDate'>;
  search: SearchState;
}

// Library State Types
export interface LibraryState extends AsyncState<LibraryItem[]> {
  filters: {
    status?: LibraryStatus | null;
    type?: ContentType | null;
    search?: string;
  };
  sort: SortState<'dateAdded' | 'title' | 'status'>;
  stats: {
    total: number;
    reading: number;
    completed: number;
    toRead: number;
  };
}

// Queue State Types
export interface QueueState {
  queue: Queue | null;
  items: AsyncState<QueueItem[]>;
  loading: LoadingState;
  error: string | null;
  lastUpdated: Date | null;
  reorderMode: boolean;
}

// List State Types
export interface ListState extends AsyncState<List[]> {
  activeList: List | null;
  items: AsyncState<ListItem[]>;
  sharing: {
    isSharing: boolean;
    shareUrl?: string;
  };
}

// Admin State Types
export interface AdminState {
  users: PaginatedState<UserData>;
  domains: AsyncState<DomainData[]>;
  stats: AsyncState<{
    userStats: UserStatsResponse;
    contentStats: ContentStatsResponse;
  }>;
}

interface DomainData {
  id: string;
  name: string;
  type?: string;
  status?: string;
}

// Cache State Types
export interface CacheEntry<T = unknown> {
  data: T;
  timestamp: Date;
  expiresAt: Date;
  key: string;
}

export interface CacheState {
  entries: Map<string, CacheEntry>;
  maxSize: number;
  defaultTTL: number;
}

// Router State Types
export interface RouterState {
  currentPath: string;
  previousPath: string | null;
  params: Record<string, string>;
  query: Record<string, string>;
  isNavigating: boolean;
}

// Performance State Types
export interface PerformanceState {
  metrics: {
    renderTime: number;
    loadTime: number;
    apiCallDuration: number;
    memoryUsage?: number;
  };
  errors: {
    count: number;
    recent: Error[];
  };
  warnings: string[];
}

// Type Utilities for State Management
export type StateSelector<T, R> = (state: T) => R;
export type StateUpdater<T> = (prev: T) => T;
export type StateAction<T> = T | StateUpdater<T>;

// Store Configuration Types
export interface StoreConfig<T> {
  initialState: T;
  persist?: {
    key: string;
    storage?: 'localStorage' | 'sessionStorage';
    whitelist?: Array<keyof T>;
    blacklist?: Array<keyof T>;
  };
  middleware?: Array<(store: unknown) => unknown>;
  devtools?: boolean;
}

// Import dependent types
import type {
  UserStatsResponse,
  ContentStatsResponse
} from './user';

import type {
  SimpleContent,
  ContentType,
  Queue,
  QueueItem,
  List,
  ListItem,
  LibraryItem,
  LibraryStatus
} from './index';

