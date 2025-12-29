import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { layouts, utils, animations, typography } from '../../shared/styles/tailwind-patterns';

export interface FeedProps<T = unknown> {
  data: T[];
  renderItem: (item: T) => JSX.Element;
  className?: string;
  loading?: boolean;
  emptyState?: JSX.Element;
  emptyMessage?: string;
}

export default function Feed<T>(props: FeedProps<T>) {
  const hasData = () => props.data.length > 0;

  return (
    <div class={`${layouts.flexColumn} w-full ${animations.fadeIn} ${props.className ?? ''}`}>
      <Show when={props.loading}>
        <div class={`${layouts.pageContainer} flex items-center justify-center py-12`}>
          <div class={`text-center ${utils.textSecondary}`}>
            <div class="animate-spin h-8 w-8 border-2 border-current border-t-transparent rounded-full mx-auto mb-4" />
            Loading...
          </div>
        </div>
      </Show>

      <Show when={!props.loading && !hasData()}>
        <div class={`${layouts.pageContainer} flex items-center justify-center py-12`}>
          <div class={`text-center ${utils.textSecondary}`}>
            {props.emptyState ?? (
              <div>
                <div class={`${typography.heroTitle} mb-4`}>📚</div>
                <p class={typography.sectionTitle}>{props.emptyMessage}</p>
              </div>
            )}
          </div>
        </div>
      </Show>

      <Show when={!props.loading && hasData()}>
        <div class="flex flex-col gap-6">
          <For each={props.data}>
            {props.renderItem}
          </For>
        </div>
      </Show>
    </div>
  );
}
