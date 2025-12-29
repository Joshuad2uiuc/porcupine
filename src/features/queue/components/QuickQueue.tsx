import { A } from '@solidjs/router';
import { Show, createEffect, For, createMemo } from 'solid-js';

import { useQueue, useQueueItems, useQueuesLoading, useQueuesError, useQueueActions } from '../../../shared/stores/contentStore';
import { utils, cards, animations, typography, textTruncation } from '../../../shared/styles/tailwind-patterns';

interface QuickQueueProps {
  defaultQueueName?: string;
  class?: string;
}

// Helper component for loading skeleton
function LoadingSkeleton() {
  return (
    <div class="p-4">
      <div class="animate-pulse space-y-3">
        <div class={`h-4 ${cards.border} rounded w-3/4`} />
        <div class={`h-4 ${cards.border} rounded w-1/2`} />
        <div class={`h-4 ${cards.border} rounded w-5/6`} />
      </div>
    </div>
  );
}

// Helper component for error state
function ErrorState(props: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div class={`p-4 ${typography.smallText} text-red-600 dark:text-semantic-error-400`}>
      {props.error}
      <button
        onClick={() => { props.onRetry(); }}
        class={'ml-2 text-primary-600 dark:text-primary-400 hover:underline ' +
          `${animations.colorTransition}`}
      >
        Retry
      </button>
    </div>
  );
}

// Helper to get author name from various formats
function getAuthorName(item: {
  author?: string | { id?: string; name: string };
  content?: { author?: { name: string } };
}): string {
  // Check top-level author first (from QueueItem transformation)
  if (item.author) {
    if (typeof item.author === 'string') {
      return item.author;
    }
    if (typeof item.author === 'object' && item.author.name) {
      return item.author.name;
    }
  }
  // Fallback to nested content.author
  if (item.content?.author?.name) {
    return item.content.author.name;
  }
  return 'Unknown Author';
}

// Helper component for queue item
function QueueItem(props: {
  item: {
    author?: string | { id?: string; name: string };
    content?: {
      title?: string;
      url?: string;
      coverImage?: string;
      author?: { name: string };
    };
  };
}) {
  return (
    <li class={cards.background}>
      <A
        href="/queue"
        class={`block px-4 py-3 ${utils.hoverBackground} ${animations.colorTransition}`}
      >
        <div class="flex items-start">
          <Show when={props.item.content?.coverImage &&
            !props.item.content.coverImage.includes('placehold.co')}>
            <img
              src={props.item.content?.coverImage}
              alt={props.item.content?.title}
              class="h-10 w-8 object-cover rounded mr-3 flex-shrink-0"
            />
          </Show>

          <div class="flex-1 min-w-0">
            <h4 class={textTruncation.title}>
              <Show when={props.item.content?.url} fallback={
                <span class={utils.textPrimary}>
                  {props.item.content?.title ?? 'Untitled'}
                </span>
              }>
                <a
                  href={props.item.content?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-primary-600 dark:text-primary-400 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {props.item.content?.title}
                </a>
              </Show>
            </h4>
            <p class={`${typography.microText} mt-1 ${textTruncation.single}`}>
              {getAuthorName(props.item)}
            </p>
          </div>
        </div>
      </A>
    </li>
  );
}

// Helper function to load queue data
async function loadQueueData(
  queueActions: ReturnType<typeof useQueueActions>
) {
  const actions = queueActions();
  await actions.loadQueue(null);
  await actions.loadQueueItems('');
}

export default function QuickQueue(props: QuickQueueProps) {
  const QUICK_QUEUE_DISPLAY_LIMIT = 3;
  const queue = useQueue();
  const queueItems = useQueueItems();
  const queuesLoading = useQueuesLoading();
  const queuesError = useQueuesError();
  const queueActions = useQueueActions();


  // Computed values from store
  const queueName = createMemo(() => {
    const queueValue = queue();
    if (queueValue) {
      return 'Reading Queue';
    }
    if (props.defaultQueueName) {
      return props.defaultQueueName;
    }
    return 'Reading Queue';
  });
  const loading = createMemo(() => {
    const loadingState = queuesLoading();
    return loadingState === 'loading';
  });

  // Fetch quick queue data
  async function fetchQuickQueue() {
    await loadQueueData(queueActions);
  }

  // Fetch data when component mounts or user changes
  createEffect(() => {
    // Fetch queue data regardless of auth state
    fetchQuickQueue().catch(console.error);
  });



  return (
    <div class={`rounded-lg border ${cards.border} ${cards.background} overflow-hidden ${props.class ?? ''}`}>
      <div class={`${cards.background} px-4 py-1 border-b ${cards.border} flex items-center justify-between`}>
        <h3 class={`font-medium ${utils.textPrimary}`}>{queueName()}</h3>
      </div>

      <div class="p-0">
        {/* Loading state */}
        <Show when={loading()}>
          <LoadingSkeleton />
        </Show>

        {/* Error state */}
        <Show when={queuesError()}>
          <ErrorState
            error={queuesError() ?? ''}
            onRetry={() => {
              fetchQuickQueue().catch(() => {
                // Error handled by component state
              });
            }}
          />
        </Show>

        {/* Content */}
        <Show when={!loading() && !queuesError()}>
          <ul class={'divide-y divide-gray-200 dark:divide-gray-700 ' +
            `${cards.background}`}>
            <Show
              when={(queueItems() ?? []).length > 0}
              fallback={
                <li class={`px-4 py-6 text-center ${cards.background}`}>
                  <p class={typography.smallText}>
                    Your queue is empty
                  </p>
                  <a
                    href="/search"
                    class={`mt-2 inline-block ${typography.link}`}
                  >
                    Find content to add
                  </a>
                </li>
              }
            >
              <For each={(queueItems() ?? []).slice(0, QUICK_QUEUE_DISPLAY_LIMIT)}>{(item) => (
                <QueueItem item={item} />
              )}</For>
            </Show>
          </ul>
        </Show>
      </div>
    </div>
  );
}
