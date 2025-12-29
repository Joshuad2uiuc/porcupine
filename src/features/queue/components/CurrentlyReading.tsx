import { A } from '@solidjs/router';
import { Show, createEffect, For, createMemo } from 'solid-js';

import { apiClient } from '../../../api/client';
import { useReadingStatusData, useReadingStatusLoading, useReadingStatusError, useReadingStatusActions } from '../../../shared/stores/contentStore';
import { utils, cards, animations, typography, textTruncation } from '../../../shared/styles/tailwind-patterns';

interface CurrentlyReadingProps {
  class?: string;
}

// Helper component for loading state
function LoadingState() {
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
        onClick={() => props.onRetry()}
        class={`ml-2 ${typography.link} ${animations.colorTransition}`}
      >
        Retry
      </button>
    </div>
  );
}

// Helper component for content item
function ContentItem(props: {
  item: {
    content: {
      id: string;
      title: string;
      url: string | null;
      coverImage: string | null;
      author: { name: string } | null;
    };
  };
}) {
  return (
    <li class={cards.background}>
      <A
        href={`/contentpost/${props.item.content.id}`}
        class={`block px-4 py-3 ${utils.hoverBackground} ${animations.colorTransition}`}
      >
        <div class="flex items-start">
          <Show when={props.item.content.coverImage &&
            !props.item.content.coverImage.includes('placehold.co')}>
            <img
              src={props.item.content.coverImage ?? ''}
              alt={props.item.content.title}
              class="h-10 w-8 object-cover rounded mr-3 flex-shrink-0"
            />
          </Show>

          <div class="flex-1 min-w-0">
            <h4 class={textTruncation.title}>
              <Show when={props.item.content.url ?? null} fallback={
                <span class={utils.textPrimary}>{props.item.content.title}</span>
              }>
                <a
                  href={props.item.content.url ?? ''}
                  target="_blank"
                  rel="noopener noreferrer"
                  class={typography.link}
                  onClick={(e) => e.stopPropagation()}
                >
                  {props.item.content.title}
                </a>
              </Show>
            </h4>
            <p class={`${typography.microText} mt-1 ${textTruncation.single} ` +
              `${utils.textSecondary}`}>
              {props.item.content.author?.name ?? 'Unknown Author'}
            </p>
          </div>
        </div>
      </A>
    </li>
  );
}

export default function CurrentlyReading(props: CurrentlyReadingProps) {
  // Use store hooks exactly like QuickQueue does
  const items = useReadingStatusData();
  const statusLoading = useReadingStatusLoading();
  const statusError = useReadingStatusError();
  const readingStatusActions = useReadingStatusActions();

  // Computed values from store (same pattern as QuickQueue)
  const loading = createMemo(() => statusLoading() === 'loading');
  const error = createMemo(() => statusError());

  // Fetch reading status data
  async function fetchCurrentlyReading() {
    // Get current user for authentication
    const currentUserData = await apiClient.getCurrentUser();

    // Load reading status through store
    await readingStatusActions().loadReadingStatus(currentUserData.id);
  }

  // Fetch data when component mounts (same pattern as QuickQueue)
  createEffect(() => {
    fetchCurrentlyReading().catch(() => {
      // Error handled by component state
    });
  });

  return (
    <div class={`rounded-lg border ${cards.border} ${cards.background} overflow-hidden ${props.class ?? ''}`}>
      <div class={`${cards.background} px-4 py-1 border-b ${cards.border} flex items-center justify-between`}>
        <h3 class={`font-medium ${utils.textPrimary}`}>Currently Reading</h3>
      </div>

      <div class="p-0">
        {/* Loading state */}
        <Show when={loading()}>
          <LoadingState />
        </Show>

        {/* Error state */}
        <Show when={error()}>
          <ErrorState
            error={error() ?? ''}
            onRetry={() => {
              fetchCurrentlyReading().catch(() => {
                // Error handled by component state
              });
            }}
          />
        </Show>

        {/* Content */}
        <Show when={!loading() && !error()}>
          <ul class={'divide-y divide-gray-200 dark:divide-gray-700 ' +
            `${cards.background}`}>
            <Show
              when={(items() ?? []).length > 0}
              fallback={
                <li class={`px-4 py-6 text-center ${cards.background}`}>
                  <p class={`${typography.smallText} ${utils.textSecondary}`}>
                    No content currently reading
                  </p>
                  <a
                    href="/search"
                    class={`mt-2 inline-block ${typography.link}`}
                  >
                    Find content to read
                  </a>
                </li>
              }
            >
              <For each={items() ?? []}>{(item) => (
                <ContentItem item={{
                  content: {
                    id: item.content.id,
                    title: item.content.title,
                    url: item.content.url,
                    coverImage: item.content.coverImage,
                    author: item.content.author ? { name: item.content.author.name } : null
                  }
                }} />
              )}</For>
            </Show>
          </ul>
        </Show>
      </div>
    </div>
  );
}
