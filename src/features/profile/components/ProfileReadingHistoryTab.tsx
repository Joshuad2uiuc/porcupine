import { Show, For } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { ICON_SIZE_MEDIUM } from '../../../shared/constants/ui';
import { utils, cards } from '../../../shared/styles/tailwind-patterns';
import { Content } from '../../content';
import type { ReadingHistoryData } from '../../content/ReadingHistoryPost';

interface ProfileReadingHistoryTabProps {
  readingHistory: ReadingHistoryData[];
  loading: boolean;
  onRefresh: () => void;
}

const ProfileReadingHistoryTab: Component<ProfileReadingHistoryTabProps> = (props) => {
  return (
    <>
      {/* Loading state for reading history */}
      <Show when={props.loading}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Reading history content */}
      <Show when={!props.loading && props.readingHistory.length > 0}>
        <div class="space-y-4">
          <For each={props.readingHistory}>
            {(historyItem) => (
              <Content
                item={historyItem.content}
                onReadingStatusRefresh={() => {
                  props.onRefresh();
                }}
                viewContext="owner"
              />
            )}
          </For>
        </div>
      </Show>

      {/* Empty state for reading history */}
      <Show when={!props.loading && props.readingHistory.length === 0}>
        <div class="text-center py-12">
          <div class={`rounded-full h-14 w-14 mx-auto flex items-center justify-center mb-4 ${cards.background}`}>
            <Icon name="clock" size={ICON_SIZE_MEDIUM} class={utils.textQuaternary} />
          </div>
          <h3 class={`text-lg font-medium mb-2 ${utils.textSecondary}`}>
            No completed reading yet
          </h3>
          <p class={`text-sm ${utils.textTertiary}`}>
            Content you've marked as partially read or finished will appear here
          </p>
        </div>
      </Show>
    </>
  );
};

export default ProfileReadingHistoryTab;
