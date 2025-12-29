import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { Content } from '../../../features/content';
import { ContentFeed } from '../../../shared/components/ContentFeed';
import { useUserQueue } from '../../../shared/hooks/useUserQueue';
import { typography } from '../../../shared/styles/tailwind-patterns';

interface UserProfileQueuesTabProps {
  userId: string;
}

const UserProfileQueuesTab: Component<UserProfileQueuesTabProps> = (props) => {
  // Use the shared hook for fetching user's queue
  // Note: userId is accessed directly since it doesn't change within this tab's lifecycle
  // eslint-disable-next-line solid/reactivity
  const { items, loading, error, refetch, queueName } = useUserQueue(props.userId);

  // Wrapper for refresh that returns void (for event handlers)
  const handleRefresh = () => {
    refetch().catch(() => {
      // Error handled by hook
    });
  };

  return (
    <>
      <div class="flex items-center justify-between mb-6">
        <h1 class={typography.pageTitle}>{queueName()}</h1>
      </div>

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
              viewContext="viewer"
            />
          )}
          emptyState={{
            icon: 'queue',
            title: 'Reading queue is empty',
            description: "This user hasn't added anything to their reading queue yet",
          }}
        />
      </Show>
    </>
  );
};

export default UserProfileQueuesTab;
