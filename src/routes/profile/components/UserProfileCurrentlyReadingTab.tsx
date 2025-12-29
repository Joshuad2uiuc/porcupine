import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { Content } from '../../../features/content';
import { ContentFeed } from '../../../shared/components/ContentFeed';
import { useUserCurrentlyReading } from '../../../shared/hooks/useUserCurrentlyReading';
import { typography } from '../../../shared/styles/tailwind-patterns';

interface UserProfileCurrentlyReadingTabProps {
  userId: string;
}

const UserProfileCurrentlyReadingTab: Component<UserProfileCurrentlyReadingTabProps> = (props) => {
  // Use the shared hook for fetching user's currently reading content
  // Note: userId is accessed directly since it doesn't change within this tab's lifecycle
  // eslint-disable-next-line solid/reactivity
  const { items, loading, error, refetch } = useUserCurrentlyReading(props.userId);

  // Wrapper for refresh that returns void (for event handlers)
  const handleRefresh = () => {
    refetch().catch(() => {
      // Error handled by hook
    });
  };

  return (
    <>
      <h1 class={`${typography.pageTitle} mb-6`}>Currently Reading</h1>

      {/* Error State */}
      <Show when={error()}>
        <div class="text-semantic-error-500 text-center py-4">
          <p>{error()}</p>
          <button
            onClick={handleRefresh}
            class="mt-2 text-primary-500 hover:underline"
          >
            Try again
          </button>
        </div>
      </Show>

      {/* Content */}
      <Show when={!error()}>
        <ContentFeed
          items={items()}
          loading={loading()}
          gap="sm"
          renderItem={(item) => (
            <Content
              item={item}
              onReadingStatusRefresh={handleRefresh}
              viewContext="viewer"
            />
          )}
          emptyState={{
            icon: 'book-open',
            title: 'No content currently reading',
            description: 'This user is not currently reading any content',
          }}
        />
      </Show>
    </>
  );
};

export default UserProfileCurrentlyReadingTab;
