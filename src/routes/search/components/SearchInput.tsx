import { Show } from 'solid-js';
import type { Component, Accessor } from 'solid-js';

import { utils, cards, animations } from '../../../shared/styles/tailwind-patterns';

interface SearchInputProps {
  query: Accessor<string>;
  onQueryChange: (query: string) => void;
  onSearch: (query: string) => void;
  onClear: () => void;
}

const SearchInput: Component<SearchInputProps> = (props) => {
  return (
    <div class="mb-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          props.onSearch(props.query());
        }}
        class="relative max-w-2xl mx-auto"
      >
        <div class="relative">
          <div class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            id="search-input"
            type="text"
            value={props.query()}
            onInput={(e) => {
              props.onQueryChange(e.currentTarget.value);
            }}
            placeholder="Search for content, books, articles, or users..."
            aria-label="Search for content, books, articles, or users"
            class={`w-full pl-10 pr-12 py-3 border rounded-lg ${cards.background} ${cards.border} ${utils.textPrimary} placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${animations.colorTransition}`}
          />
          <Show when={props.query().trim()}>
            <button
              type="button"
              onClick={() => props.onClear()}
              class={`absolute right-3 top-1/2 transform -translate-y-1/2 ${utils.textTertiary} hover:${utils.textSecondary} ${animations.colorTransition}`}
              aria-label="Clear search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </Show>
        </div>
      </form>
    </div>
  );
};

export default SearchInput;
