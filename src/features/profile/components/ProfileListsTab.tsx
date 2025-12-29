import { useNavigate } from '@solidjs/router';
import { Show, For } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import CollectionCard from '../../../shared/components/collections/CollectionCard';
import type { CollectionItem } from '../../../shared/components/collections/CollectionIndex';
import { SKELETON_LOADING_ITEMS_COUNT, ICON_SIZE_MEDIUM } from '../../../shared/constants/ui';
import { utils, cards, animations } from '../../../shared/styles/tailwind-patterns';
import type { ReadingList } from '../../../shared/types';

interface ProfileListsTabProps {
  lists: ReadingList[];
  loading: boolean;
}

/**
 * Format stats for a list item (item count display)
 */
function formatListStats(item: CollectionItem): string {
  const itemCount = item.itemCount ?? 0;
  return `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
}

/**
 * Convert ReadingList to CollectionItem for CollectionCard compatibility
 */
function toCollectionItem(list: ReadingList): CollectionItem {
  return {
    id: list.id,
    userId: list.userId,
    name: list.name,
    title: list.title,
    itemCount: list.itemCount,
    isPublic: list.isPublic,
    isDefault: false,
    createdAt: list.createdAt,
    updatedAt: list.updatedAt
  };
}

const ProfileListsTab: Component<ProfileListsTabProps> = (props) => {
  const navigate = useNavigate();

  const handleListClick = (collection: CollectionItem) => {
    navigate(`/lists/${collection.id}`);
  };

  return (
    <>
      {/* Loading state for lists */}
      <Show when={props.loading}>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <For each={Array.from({ length: SKELETON_LOADING_ITEMS_COUNT }, (_, i) => i + 1)}>
            {() => (
              <div class={`${cards.background} rounded-lg p-4 ${animations.loading}`}>
                <div class="animate-pulse">
                  <div class={`h-4 ${utils.border} rounded w-3/4 mb-3`} />
                  <div class={`h-3 ${utils.border} rounded w-1/2`} />
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>

      {/* Lists content - using CollectionCard in grid layout */}
      <Show when={!props.loading && props.lists.length > 0}>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <For each={props.lists}>
            {(list) => (
              <CollectionCard
                collection={toCollectionItem(list)}
                onCardClick={handleListClick}
                formatStats={formatListStats}
              />
            )}
          </For>
        </div>
      </Show>

      {/* Empty state for lists */}
      <Show when={!props.loading && props.lists.length === 0}>
        <div class="text-center py-12">
          <div class={`rounded-full h-14 w-14 mx-auto flex items-center justify-center mb-4 ${cards.background}`}>
            <Icon name="list" size={ICON_SIZE_MEDIUM} class={utils.textQuaternary} />
          </div>
          <h3 class={`text-lg font-medium mb-2 ${utils.textSecondary}`}>
            No lists yet
          </h3>
          <p class={`text-sm ${utils.textTertiary}`}>
            Create your first reading list to organize your content
          </p>
        </div>
      </Show>
    </>
  );
};

export default ProfileListsTab;
