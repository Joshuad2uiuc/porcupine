import { A } from '@solidjs/router';
import type { JSX } from 'solid-js';
import { createEffect } from 'solid-js';

import { currentUser } from '../../../shared/auth';
import { Icon } from '../../../shared/components';
import { useIsMobileLayout } from '../../../shared/stores';
import { utils, animations } from '../../../shared/styles/tailwind-patterns';
import type { InteractionType, UserInfo } from '../../../shared/types/content';
import { formatCompactDate } from '../../../shared/utils/dateUtils';

interface PostHeaderProps {
  user: UserInfo;
  timestamp: string;
  interactionType: InteractionType;
  onUserClick?: (e: MouseEvent) => void;
  onShareClick?: (e: MouseEvent) => void;
  onDeleteClick?: (e: MouseEvent) => void;
  canDelete?: boolean;
  isDeleting?: boolean;
}

// Helper function to get profile URL
function getProfileUrl(userId: string): string {
  const user = currentUser();
  if (user && user.id === userId) {
    return '/profile';
  }
  return `/profile/${userId}`;
}

// Helper function to format timestamp
function formatTimestamp(timestamp: string, isMobile: boolean): string {
  if (!timestamp) {
    return 'No date';
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  if (isMobile) {
    return formatCompactDate(date);
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Helper component for mobile layout
function MobileLayout(props: {
  user: UserInfo;
  interactionType: InteractionType;
  timestamp: string;
  getInteractionIcon: (type: InteractionType) => string;
  getInteractionText: (type: InteractionType) => string;
}) {
  return (
    <div class="flex flex-col gap-1">
      <A
        href={getProfileUrl(props.user.id)}
        class={`text-sm font-medium ${utils.textPrimary} cursor-pointer ` +
          `hover:underline ${animations.colorTransition}`}
        title={`View ${props.user.name}'s profile`}
        onClick={e => e.stopPropagation()}
      >
        {props.user.name} <span class={`${utils.textTertiary} font-normal text-xs`}>
          @{props.user.handle ?? props.user.id}
        </span>
      </A>

      <div class="flex items-center gap-2">
        <span class={`inline-flex items-center gap-1 text-xs ${utils.textSecondary}`}>
          <Icon name={props.getInteractionIcon(props.interactionType)} size={12} />
          {props.getInteractionText(props.interactionType)}
        </span>

        <span class={`${utils.textQuaternary}`}>•</span>

        <span class={`text-xs ${utils.textTertiary}`}>
          {formatTimestamp(props.timestamp, true)}
        </span>
      </div>
    </div>
  );
}

// Helper component for desktop layout
function DesktopLayout(props: {
  user: UserInfo;
  interactionType: InteractionType;
  timestamp: string;
  getInteractionIcon: (type: InteractionType) => string;
  getInteractionText: (type: InteractionType) => string;
}) {
  return (
    <div class="flex items-center gap-2 h-6 leading-6">
      <A
        href={getProfileUrl(props.user.id)}
        class={`text-base font-medium ${utils.textPrimary} cursor-pointer hover:underline ` +
          `${animations.colorTransition}`}
        title={`View ${props.user.name}'s profile`}
        onClick={e => e.stopPropagation()}
      >
        {props.user.name} <span class={`${utils.textTertiary} font-normal`}>
          @{props.user.handle ?? props.user.id}
        </span>
      </A>

      <span class={`inline-flex items-center gap-1 text-base ${utils.textSecondary}`}>
        <Icon name={props.getInteractionIcon(props.interactionType)} size={18} />
        {props.getInteractionText(props.interactionType)}
      </span>

      <span class={`${utils.textQuaternary} text-base`}>•</span>

      <span class={`text-base ${utils.textTertiary}`}>
        {formatTimestamp(props.timestamp, false)}
      </span>
    </div>
  );
}

export default function PostHeader(props: PostHeaderProps): JSX.Element {
  // Use global mobile layout state
  const isMobileLayout = useIsMobileLayout();

  // Debug logging for mobile layout state
  createEffect(() => {
  });

  const getInteractionText = (type: InteractionType): string => {
    switch(type) {
      case 'wrote':
        return 'Wrote';
      case 'published':
        return 'Published';
      case 'queued':
        return 'Queued';
      case 'read':
        return 'Read';
      case 'reading':
        return 'Reading';
      case 'bought':
        return 'Bought';
      default:
        return 'Shared';
    }
  };

  const getInteractionIcon = (type: InteractionType): string => {
    switch(type) {
      case 'wrote':
        return 'pencil';
      case 'published':
        return 'grid';
      case 'queued':
        return 'queue';
      case 'read':
        return 'book-open';
      case 'reading':
        return 'book';
      case 'bought':
        return 'check-circle';
      default:
        return 'star';
    }
  };

  return (
    <div class="p-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        {/* User info with improved typography */}
        <div>
          {isMobileLayout() ? (
            <MobileLayout
              user={props.user}
              interactionType={props.interactionType}
              timestamp={props.timestamp}
              getInteractionIcon={getInteractionIcon}
              getInteractionText={getInteractionText}
            />
          ) : (
            <DesktopLayout
              user={props.user}
              interactionType={props.interactionType}
              timestamp={props.timestamp}
              getInteractionIcon={getInteractionIcon}
              getInteractionText={getInteractionText}
            />
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div class="flex items-center gap-2">
        {/* Delete Button */}
        {props.canDelete && props.onDeleteClick && (
          <button
            class={`w-6 h-6 p-1 rounded ${animations.colorTransition} ${utils.textTertiary} hover:text-red-500 ${utils.hoverBackground} ${props.isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={props.isDeleting ? 'Deleting...' : 'Delete this post'}
            onClick={props.onDeleteClick}
            disabled={props.isDeleting}
          >
            {props.isDeleting ? (
              <div class="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
            ) : (
              <Icon name="trash" size={16} />
            )}
          </button>
        )}

        {/* Share Link Button */}
        {props.onShareClick && (
          <button
            class={`w-6 h-6 p-1 rounded ${animations.colorTransition} ${utils.textTertiary} hover:text-primary-500 ${utils.hoverBackground}`}
            title="Copy link to this post"
            onClick={props.onShareClick}
          >
            <Icon name="share-network" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
