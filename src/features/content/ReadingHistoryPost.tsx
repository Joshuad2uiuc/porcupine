import { A } from '@solidjs/router';
import type { JSX } from 'solid-js';
import { createMemo, Show } from 'solid-js';

import { Icon } from '../../shared/components';
import { utils, cards, shadows, animations, typography } from '../../shared/styles/tailwind-patterns';
import type {
  ContentData,
  ReadingStatus,
  ContentActions
} from '../../shared/types/content';

import { Content } from './Content';

// Reading history data structure
export interface ReadingHistoryData {
  id: string;
  userId: string;
  contentId: string;
  status: ReadingStatus;
  createdAt: string;
  updatedAt: string;
  content: ContentData;
  user?: {
    id: string;
    name: string;
    handle: string;
  };
}

interface ReadingHistoryPostProps {
  historyItem: ReadingHistoryData;
  className?: string;
  onUserClick?: (userId: string) => void;
  onContentActions?: ContentActions;
}

// Status display configuration - simplified and minimalistic
const STATUS_CONFIG = {
  NONE: {
    label: 'Removed Status',
    icon: 'circle'
  },
  READING: {
    label: 'Started Reading',
    icon: 'book-open'
  },
  PAUSED: {
    label: 'Paused',
    icon: 'bookmark-simple'
  },
  PARTIALLY_READ: {
    label: 'Partially Read',
    icon: 'book'
  },
  COMPLETED: {
    label: 'Completed Reading',
    icon: 'check-circle'
  }
} as const;

export default function ReadingHistoryPost(props: ReadingHistoryPostProps): JSX.Element {
  const statusConfig = createMemo(() => {
    const status = props.historyItem.status;
    switch (status) {
      case 'NONE':
        return STATUS_CONFIG.NONE;
      case 'READING':
        return STATUS_CONFIG.READING;
      case 'PAUSED':
        return STATUS_CONFIG.PAUSED;
      case 'PARTIALLY_READ':
        return STATUS_CONFIG.PARTIALLY_READ;
      case 'COMPLETED':
        return STATUS_CONFIG.COMPLETED;
      default:
        return STATUS_CONFIG.NONE;
    }
  });

  return (
    <div
      class={`${cards.background} ${cards.border} border rounded-lg ${shadows.content} ${animations.contentLoad} w-full ${props.className ?? ''}`}
      style={{ overflow:'visible !important' }}
    >
      {/* Reading Status Header - Similar to PostHeader */}
      <div class="p-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          {/* User info with reading status */}
          <div>
            <Show when={props.historyItem.user}>
              {(user) => (
                <A
                  href={`/profile/${user().id}`}
                  class={`${typography.cardTitle} cursor-pointer hover:underline ${animations.colorTransition}`}
                  title={`View ${user().name}'s profile`}
                  onClick={e => e.stopPropagation()}
                >
                  {user().name} <span class={`${utils.textTertiary} font-normal`}>@{user().handle || user().id}</span>
                </A>
              )}
            </Show>

            <div class="flex items-center mt-0.5">
              <span class={`inline-flex items-center gap-1 text-sm ${utils.textSecondary}`}>
                <Icon name={statusConfig().icon} size={14} />
                {statusConfig().label}
              </span>

              <span class={`mx-1.5 ${utils.textQuaternary}`}>•</span>

              <span class={`text-xs ${utils.textTertiary}`}>
                {(() => {
                  if (!props.historyItem.updatedAt) {
                    return 'No date';
                  }
                  const date = new Date(props.historyItem.updatedAt);
                  if (Number.isNaN(date.getTime())) {
                    return 'Invalid date';
                  }
                  return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });
                })()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content wrapper */}
      <div
        class={`mx-4 mb-4 rounded-lg ${utils.pageBackground}`}
        style={{ overflow:'visible !important' }}
      >
        <Content
          item={props.historyItem.content}
          onRead={props.onContentActions?.onRead}
          // eslint-disable-next-line solid/no-react-specific-props
          className="border-0 shadow-none"
          inPost={true} // Flag to indicate it's inside a post
        />
      </div>
    </div>
  );
}
