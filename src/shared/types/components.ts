// Component-specific types to replace 'any' usage

import type { JSX } from 'solid-js';

import type { ContentItem } from './content';
import type { Queue } from './lists';

export interface FeedProps {
  items: ContentItem[];
  loading?: boolean;
  error?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  emptyMessage?: string;
}

export interface ContentPostProps {
  content: ContentItem;
  showActions?: boolean;
  compact?: boolean;
  onAction?: (action: string, contentId: string) => void;
}

export interface UserAvatarProps {
  user?: {
    name: string;
    handle?: string;
    avatar?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  fallbackColor?: string;
}

export interface PostHeaderProps {
  user: {
    name: string;
    handle?: string;
    avatar?: string;
  };
  actionType: 'read' | 'queued' | 'wrote';
  timestamp: string;
  compact?: boolean;
}

export interface PostActionsProps {
  contentId: string;
  userHasInLibrary?: boolean;
  userHasInQueue?: boolean;
  onLibraryToggle?: (contentId: string) => void;
  onQueueToggle?: (contentId: string) => void;
  onShare?: (contentId: string) => void;
  loading?: boolean;
}

export interface ReadingStatusDropdownProps {
  contentId: string;
  currentStatus?: 'reading' | 'completed' | 'to_read' | null;
  onStatusChange?: (status: 'reading' | 'completed' | 'to_read') => void;
  disabled?: boolean;
}

export interface QuickCreatePostProps {
  initialContent?: Partial<ContentItem>;
}

export interface SearchBarFilters {
  type?: ContentItem['type'];
  domain?: string;
  dateRange?: {
    from?: string;
    to?: string;
  };
  sortBy?: 'relevance' | 'date' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchBarProps {
  onSearch: (query: string, filters?: SearchBarFilters) => void;
  loading?: boolean;
  placeholder?: string;
  showFilters?: boolean;
}

export interface SearchResultsProps {
  results: ContentItem[];
  query: string;
  loading?: boolean;
  total?: number;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export interface UserSearchResultProps {
  user: {
    id: string;
    name: string;
    handle?: string;
    avatar?: string;
  };
  isFollowing?: boolean;
  onFollowToggle?: (userId: string) => void;
}

export interface LibraryShelfItemProps {
  item: ContentItem;
  status?: 'reading' | 'completed' | 'to_read';
  onStatusChange?: (contentId: string, status: string) => void;
  onRemove?: (contentId: string) => void;
}

export interface QueueManagerProps {
  queue: Queue;
  items: ContentItem[];
  onReorder?: (items: ContentItem[]) => void;
  onRemoveItem?: (contentId: string) => void;
  loading?: boolean;
}

export interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  onClose?: () => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: JSX.Element;
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children: JSX.Element;
  onClick?: (e: MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface CardProps {
  children: JSX.Element;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  className?: string;
}

export interface BadgeProps {
  children: JSX.Element;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
}

export interface IconProps {
  name: string;
  size?: number | string;
  color?: string;
  className?: string;
}
