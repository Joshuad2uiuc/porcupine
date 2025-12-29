import type { Component } from 'solid-js';
import { For, Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, cards, shadows, animations } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';

interface List {
  id: string;
  name: string;
  isPublic: boolean;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  coverImage?: string;
}

interface ListDetailViewProps {
  list: List | null;
  listItems: ContentData[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  searchResults: ContentData[];
  isSearching: boolean;
  onBack: () => void;
  onEdit: (list: List) => void;
  onDelete: (listId: string) => void;
  onSearch: () => void;
  onAddItem: (item: ContentData) => void;
  onRemoveItem: (itemId: string) => void;
  formatDate: (dateString: string) => string;
}

// Header component with navigation and actions
const ListHeader: Component<{
  list: List | null;
  onBack: () => void;
  onEdit: (list: List) => void;
  onDelete: (listId: string) => void;
}> = (props) => (
  <div class="flex justify-between items-center mb-6">
    <div class="flex items-center">
      <button
        onClick={() => props.onBack()}
        class={`mr-3 p-1 rounded-md ${utils.hoverBackground} ${animations.colorTransition}`}
      >
        <Icon name="arrow-left" size={20} />
      </button>
      <div>
        <h3 class={`text-lg font-medium ${utils.textPrimary}`}>
          {props.list?.name}
        </h3>
      </div>
    </div>
    <div class="flex space-x-2">
      <button
        onClick={() => {
          const list = props.list;
          if (list) {
            props.onEdit(list);
          }
        }}
        class={`p-2 rounded-md ${utils.textSecondary} ${utils.hoverBackground} ${animations.colorTransition}`}
        title="Edit list"
      >
        <Icon name="pencil" size={18} />
      </button>
      <button
        onClick={() => {
          const listId = props.list?.id;
          if (listId) {
            props.onDelete(listId);
          }
        }}
        class={`p-2 rounded-md ${utils.textSecondary} ${utils.hoverBackground} ${animations.colorTransition}`}
        title="Delete list"
      >
        <Icon name="trash" size={18} />
      </button>
    </div>
  </div>
);

// Search section for adding items to the list
const SearchSection: Component<{
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  isSearching: boolean;
  searchResults: ContentData[];
  onSearch: () => void;
  onAddItem: (item: ContentData) => void;
}> = (props) => (
  <div class="mb-6">
    <h4 class={`text-md font-medium mb-2 ${utils.textPrimary}`}>
      Add items to this list
    </h4>
    <div class="flex space-x-2">
      <div class="flex-grow relative">
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label for="search-content" id="search-content-label" class="sr-only">
          Search for content to add
        </label>
        <input
          type="text"
          id="search-content"
          aria-labelledby="search-content-label"
          value={props.searchTerm}
          onInput={(e) => props.setSearchTerm(e.currentTarget.value)}
          onKeyPress={(e) => e.key === 'Enter' && props.onSearch()}
          placeholder="Search for content to add..."
          class={`w-full px-4 py-2 border rounded-md ${cards.background} ${cards.border} ${utils.textPrimary} focus:ring-2 focus:ring-primary-500 focus:outline-none`}
        />
        {props.isSearching && (
          <div class="absolute right-3 top-2.5">
            <div class="animate-spin h-4 w-4 border-2 border-primary-500 rounded-full border-t-transparent" />
          </div>
        )}
      </div>
      <button
        onClick={() => props.onSearch()}
        class="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
      >
        Search
      </button>
    </div>

    <Show when={props.searchResults.length > 0}>
      <div class={`mt-3 border rounded-md overflow-hidden ${cards.border}`}>
        <For each={props.searchResults}>
          {(item) => (
            <div class={`flex justify-between items-center p-3 border-b last:border-b-0 ${cards.border} ${utils.hoverBackground}`}>
              <div>
                <h5 class={`font-medium ${utils.textPrimary}`}>{item.title}</h5>
                <p class={`text-sm ${utils.textSecondary}`}>
                  {(item.authors && item.authors.length > 0) ? item.authors.join(', ') : (item.author?.name ?? 'Unknown author')} • {item.type}
                </p>
              </div>
              <button
                onClick={() => props.onAddItem(item)}
                class="px-3 py-1 bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300 rounded-md hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors"
              >
                Add
              </button>
            </div>
          )}
        </For>
      </div>
    </Show>
  </div>
);

// List items display section
const ListItemsSection: Component<{
  listItems: ContentData[];
  onRemoveItem: (itemId: string) => void;
  formatDate: (dateString: string) => string;
}> = (props) => (
  <div>
    <h4 class={`text-md font-medium mb-3 ${utils.textPrimary}`}>
      Items in this list ({props.listItems.length})
    </h4>

    <Show when={props.listItems.length > 0} fallback={
      <div class={`text-center py-8 border border-dashed rounded-md ${utils.textSecondary} ${cards.border}`}>
        This list is empty. Search for content to add items.
      </div>
    }>
      <div class="space-y-3">
        <For each={props.listItems}>
          {(item) => (
            <div class={`flex justify-between items-center p-3 rounded-md ${utils.pageBackground}`}>
              <div class="flex-grow">
                <h5 class={`font-medium ${utils.textPrimary}`}>{item.title}</h5>
                <p class={`text-sm ${utils.textSecondary}`}>
                  {(item.authors && item.authors.length > 0) ? item.authors.join(', ') : (item.author?.name ?? 'Unknown author')} • {item.type}
                </p>
              </div>
              <div class="flex space-x-2 items-center">
                <span class={`text-xs whitespace-nowrap ${utils.textTertiary}`}>
                  Added {props.formatDate(new Date().toISOString())}
                </span>
                <button
                  onClick={() => props.onRemoveItem(item.id)}
                  class={`p-1 ${utils.textSecondary} hover:text-red-500 dark:hover:text-red-400`}
                  title="Remove from list"
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            </div>
          )}
        </For>
      </div>
    </Show>
  </div>
);

// Main component - now under 100 lines
export const ListDetailView: Component<ListDetailViewProps> = (props) => {
  return (
    <div class={`${cards.background} rounded-lg p-6 ${shadows.sm} border ${cards.border}`}>
      <ListHeader
        list={props.list}
        onBack={props.onBack}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
      />

      <SearchSection
        searchTerm={props.searchTerm}
        setSearchTerm={props.setSearchTerm}
        isSearching={props.isSearching}
        searchResults={props.searchResults}
        onSearch={props.onSearch}
        onAddItem={props.onAddItem}
      />

      <ListItemsSection
        listItems={props.listItems}
        onRemoveItem={props.onRemoveItem}
        formatDate={props.formatDate}
      />
    </div>
  );
};
