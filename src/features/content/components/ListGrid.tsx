import type { Component } from 'solid-js';
import { For, Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, cards, shadows, animations, typography } from '../../../shared/styles/tailwind-patterns';

interface List {
  id: string;
  name: string;
  isPublic: boolean;
  itemCount: number;
  updatedAt: string;
  coverImage?: string;
}

interface ListGridProps {
  lists: List[];
  onSelectList: (listId: string) => void;
  onCreateNew: () => void;
  formatDate: (dateString: string) => string;
}

export const ListGrid: Component<ListGridProps> = (props) => {
  const getGradientClass = (listId: string) => {
    if (listId === 'list-1') {
      return 'from-primary-500 to-primary-600';
    }
    if (listId === 'list-2') {
      return 'from-amber-500 to-orange-600';
    }
    return 'from-emerald-500 to-teal-600';
  };

  return (
    <div class={`${cards.background} rounded-lg p-6 ${shadows.sm} border ${cards.border}`}>
      <div class="flex justify-between items-center mb-6">
        <h3 class={`text-lg font-medium ${utils.textPrimary}`}>
          Your Reading Lists
        </h3>
        <button
          onClick={() => props.onCreateNew()}
          class={`flex items-center px-3 py-1.5 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors ${typography.smallText}`}
        >
          <Icon name="plus" size={16} class="mr-1" />
          New List
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <For each={props.lists}>
          {(list) => (
            <button
              type="button"
              aria-label={`View ${list.name} list`}
              class={`border rounded-lg overflow-hidden hover:${shadows.md} ${animations.allTransition} cursor-pointer ${cards.border} w-full text-left`}
              onClick={() => props.onSelectList(list.id)}
            >
              <div
                class={`h-32 bg-gradient-to-r ${getGradientClass(list.id)} relative`}
              >
                <Show when={list.coverImage}>
                  <img
                    src={list.coverImage}
                    alt={list.name}
                    class="w-full h-full object-cover mix-blend-overlay"
                  />
                </Show>
                <div class="absolute bottom-3 right-3">
                  <span class={`text-xs px-2 py-1 rounded-md ${cards.background} ${utils.textSecondary}`}>
                    {list.itemCount} items
                  </span>
                </div>
                <div class="absolute top-3 right-3">
                  <span class={`text-xs px-2 py-1 rounded-md ${
                    list.isPublic ?
                      'bg-semantic-success-100 text-semantic-success-800 dark:bg-semantic-success-900 dark:text-semantic-success-200' :
                      `${utils.pageBackground} ${utils.textSecondary}`
                  }`}>
                    {list.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h4 class={`font-medium mb-1 truncate ${utils.textPrimary}`}>{list.name}</h4>
                <p class={`text-xs mt-2 ${utils.textTertiary}`}>
                  Updated {props.formatDate(list.updatedAt)}
                </p>
              </div>
            </button>
          )}
        </For>
      </div>
    </div>
  );
};
