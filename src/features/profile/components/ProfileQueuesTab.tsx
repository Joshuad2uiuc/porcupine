import { A } from '@solidjs/router';
import { Show, For } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { ICON_SIZE_MEDIUM } from '../../../shared/constants/ui';
import { utils, cards, typography } from '../../../shared/styles/tailwind-patterns';
import type { ContentAuthor, ContentType } from '../../../shared/types';
import type { QueueItem } from '../../../shared/types/lists';
import { Content } from '../../content';
import type { QueueWithItems } from '../hooks/profileDataFetchers';

interface ProfileQueuesTabProps {
  queue: QueueWithItems | null;
  loading: boolean;
  onQueueRefresh?: () => void;
}

// Helper to get content ID from queue item
function getContentId(item: QueueItem): string {
  if (item.contentId) {
    return item.contentId;
  }
  return item.content?.id ?? '';
}

// Helper to get title from queue item
function getTitle(item: QueueItem): string {
  const contentTitle = item.content?.title;
  if (contentTitle) {
    return contentTitle;
  }
  if (item.title) {
    return item.title;
  }
  return 'Untitled';
}

// Helper to get content type from queue item
function getContentType(item: QueueItem): ContentType {
  const contentType = item.content?.type ?? item.type;
  return (contentType ?? 'article') as ContentType;
}

// Helper to transform author to ContentAuthor format
function getAuthor(item: QueueItem): ContentAuthor | undefined {
  const author = item.content?.author ?? item.author;
  if (!author) {
    return;
  }
  if (typeof author === 'string') {
    return { name: author };
  }
  return author;
}

// Helper to transform queue item to content data format
function transformQueueItemToContent(item: QueueItem) {
  return {
    id: getContentId(item),
    title: getTitle(item),
    description: item.content?.description ?? item.description,
    type: getContentType(item),
    url: item.content?.url ?? item.url,
    coverImage: item.content?.coverImage ?? item.coverImage,
    author: getAuthor(item),
    domain: item.content?.domain?.name ?? item.domain?.name,
    inLibrary: false,
    hasRead: false,
    wantToRead: true,
  };
}

const ProfileQueuesTab: Component<ProfileQueuesTabProps> = (props) => {
  const itemCount = () => {
    if (!props.queue) {
      return 0;
    }
    return props.queue.items.length;
  };

  return (
    <>
      {/* Loading state */}
      <Show when={props.loading}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Queue items using Content component */}
      <Show when={!props.loading && props.queue && itemCount() > 0}>
        <div class="space-y-4">
          <For each={props.queue?.items ?? []}>
            {(item) => (
              <Content
                item={transformQueueItemToContent(item)}
                onQueueRefresh={() => {
                  props.onQueueRefresh?.();
                }}
                viewContext="owner"
              />
            )}
          </For>
        </div>
      </Show>

      {/* Empty state */}
      <Show when={!props.loading && (!props.queue || itemCount() === 0)}>
        <div class="text-center py-12">
          <div class={`rounded-full h-14 w-14 mx-auto flex items-center justify-center mb-4 ${cards.background}`}>
            <Icon name="queue" size={ICON_SIZE_MEDIUM} class={utils.textQuaternary} />
          </div>
          <h3 class={`text-lg font-medium mb-2 ${utils.textSecondary}`}>
            Your reading queue is empty
          </h3>
          <p class={`${typography.smallText} mb-4 ${utils.textTertiary}`}>
            Add content to your queue to keep track of what you want to read next
          </p>
          <A
            href="/search"
            class="text-primary-600 dark:text-primary-400 hover:underline"
          >
            Find content to add
          </A>
        </div>
      </Show>
    </>
  );
};

export default ProfileQueuesTab;
