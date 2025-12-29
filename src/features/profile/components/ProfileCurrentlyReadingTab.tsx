import { Show, For } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { ICON_SIZE_MEDIUM } from '../../../shared/constants/ui';
import { utils, cards } from '../../../shared/styles/tailwind-patterns';
import type { ContentType } from '../../../shared/types';
import { Content } from '../../content';

interface CurrentlyReadingItem {
  content: {
    id: string;
    title: string;
    author?: { name: string };
    type: string;
    description?: string;
    url?: string;
    coverImage?: string;
  };
  status: string;
  updatedAt: string;
  createdAt: string;
}

interface ProfileCurrentlyReadingTabProps {
  currentlyReading: CurrentlyReadingItem[];
  loading: boolean;
  onRefresh: () => void;
}

const ProfileCurrentlyReadingTab: Component<ProfileCurrentlyReadingTabProps> = (props) => {
  return (
    <>
      {/* Loading state for currently reading */}
      <Show when={props.loading}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Currently reading content */}
      <Show when={!props.loading && props.currentlyReading.length > 0}>
        <div class="space-y-4">
          <For each={props.currentlyReading}>
            {(item) => (
              <Content
                item={{
                  ...item.content,
                  type: item.content.type as ContentType,
                  inLibrary: false,
                  hasRead: false,
                  wantToRead: false
                }}
                onReadingStatusRefresh={() => {
                  props.onRefresh();
                }}
                viewContext="owner"
              />
            )}
          </For>
        </div>
      </Show>

      {/* Empty state for currently reading */}
      <Show when={!props.loading && props.currentlyReading.length === 0}>
        <div class="text-center py-12">
          <div class={`rounded-full h-14 w-14 mx-auto flex items-center justify-center mb-4 ${cards.background}`}>
            <Icon name="book-open" size={ICON_SIZE_MEDIUM} class={utils.textQuaternary} />
          </div>
          <h3 class={`text-lg font-medium mb-2 ${utils.textSecondary}`}>
            No content currently reading
          </h3>
          <p class={`text-sm ${utils.textTertiary}`}>
            Start reading some content to see your progress here
          </p>
        </div>
      </Show>
    </>
  );
};

export default ProfileCurrentlyReadingTab;
