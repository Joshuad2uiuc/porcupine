import { useNavigate } from '@solidjs/router';
import { createMemo, lazy } from 'solid-js';
import type { Component } from 'solid-js';

import type { UserReadingHistoryItem } from '../../../api/services/user';
import { ContentFeed } from '../../../shared/components/ContentFeed';
import { typography } from '../../../shared/styles/tailwind-patterns';
import type { ContentData, ReadingStatus } from '../../../shared/types';

const ReadingHistoryPost = lazy(() => import('../../../features/content/ReadingHistoryPost'));

interface ReadingHistoryData extends UserReadingHistoryItem {
  userId?: string;
}

interface UserProfileReadingHistoryTabProps {
  readingHistory: ReadingHistoryData[];
  loading: boolean;
  userId: string | undefined;
}

// Extended ContentData type that includes the original history item for rendering
interface ReadingHistoryContentItem extends ContentData {
  _originalItem: ReadingHistoryData;
}

const UserProfileReadingHistoryTab: Component<UserProfileReadingHistoryTabProps> = (props) => {
  const navigate = useNavigate();

  // Transform reading history items to an array with ContentData shape
  // Note: We keep the original structure because ReadingHistoryPost needs the full historyItem
  const items = createMemo((): ReadingHistoryContentItem[] => {
    const result: ReadingHistoryContentItem[] = [];

    for (const item of props.readingHistory) {
      const content = item.content;
      // Skip items without content
      if (!content?.id || !props.userId) {
        continue;
      }

      // Get type from either type or contentType field
      const resolvedType = content.type ?? content.contentType;

      result.push({
        id: content.id,
        title: content.title,
        type: resolvedType,
        inLibrary: false,
        hasRead: false,
        wantToRead: false,
        _originalItem: item,
      });
    }

    return result;
  });

  return (
    <>
      <h1 class={`${typography.pageTitle} mb-6`}>Reading History</h1>

      <ContentFeed
        items={items()}
        loading={props.loading}
        gap="sm"
        renderItem={(item) => {
          const historyItem = (item as ReadingHistoryContentItem)._originalItem;
          if (!historyItem.content?.id || !props.userId) {
            return null as unknown as HTMLElement;
          }

          return (
            <ReadingHistoryPost
              historyItem={{
                ...historyItem,
                userId: props.userId,
                status: historyItem.status as ReadingStatus,
                content: {
                  id: historyItem.content.id,
                  title: historyItem.content.title || 'Unknown Title',
                  author: historyItem.content.author,
                  type: historyItem.content.type ?? 'article',
                  description: historyItem.content.description,
                  url: historyItem.content.url,
                  coverImage: historyItem.content.coverImage,
                  readingTime: historyItem.content.readingTime,
                  pages: historyItem.content.pages,
                  domain: historyItem.content.domain,
                  publishedDate: historyItem.content.publishedDate,
                  inLibrary: false,
                  hasRead: false,
                  wantToRead: false,
                },
              }}
              onUserClick={(userId) => {
                // Navigate to user profile if it's a different user
                if (userId !== props.userId) {
                  navigate(`/profile/${userId}`);
                }
              }}
            />
          );
        }}
        emptyState={{
          icon: 'clock',
          title: 'No reading history yet',
          description: "This user hasn't started tracking their reading progress",
        }}
      />
    </>
  );
};

export default UserProfileReadingHistoryTab;
