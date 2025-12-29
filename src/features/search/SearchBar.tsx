import { createSignal, Show, createEffect } from 'solid-js';

import { Icon } from '../../shared/components';
import { utils, forms, animations } from '../../shared/styles/tailwind-patterns';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onToggleExpand: (expanded: boolean) => void;
  expanded?: boolean;
  initialQuery?: string;
  debounceMs?: number; // Optional debounce delay
}

export default function SearchBar(props: SearchBarProps) {
  const [query, setQuery] = createSignal(props.initialQuery ?? '');

  // Debounce timer for search
  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  // Extract debounceMs from props once to avoid reactive access warning
  const DEFAULT_DEBOUNCE_MS = 300;
  const debounceMs = () => props.debounceMs ?? DEFAULT_DEBOUNCE_MS; // Default 300ms debounce

  // Update query when initialQuery changes
  createEffect(() => {
    if (props.initialQuery != null) {
      setQuery(props.initialQuery);
    }
  });

  const handleSearch = (e: Event) => {
    e.preventDefault();
    props.onSearch(query());
  };

  // Debounced search function
  const debouncedSearch = (searchQuery: string) => {
    if (searchTimer) {
      clearTimeout(searchTimer);
    }

    searchTimer = setTimeout(() => {
      if (searchQuery.trim()) {
        props.onSearch(searchQuery);
      }
    }, debounceMs());
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    // Trigger debounced search for auto-search
    debouncedSearch(value);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      props.onToggleExpand(false);
    } else if (e.key === 'Enter') {
      // Clear timer and search immediately on Enter
      if (searchTimer) {
        clearTimeout(searchTimer);
        searchTimer = null;
      }
      props.onSearch(query());
    }
  };

  const handleInputFocus = () => {
    props.onToggleExpand(true);
  };

  const handleInputBlur = () => {
    // Only collapse if the query is empty
    if (!query()) {
      props.onToggleExpand(false);
    }
  };

  return (
    <div
      class={`relative ${animations.allTransition} ${
        props.expanded ?
          'w-full md:w-96' :
          'w-10 md:w-48'
      }`}
    >
      <form onSubmit={handleSearch} class="relative">
        <div class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none z-10">
          <Icon name="magnifying-glass" size={16} class={utils.textTertiary} />
        </div>
        <input
          type="text"
          aria-label="Search"
          class={`${forms.inputBase} ${forms.inputFocus} ${animations.allTransition} pl-10 pr-12 ${props.expanded ? 'opacity-100' : 'opacity-80'}`}
          placeholder="Search..."
          value={query()}
          onInput={(e) => handleInputChange(e.currentTarget.value)}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
        />

        <Show when={query().length > 0}>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              // Focus back on the input
              const input = document.querySelector('input');
              input?.focus();
            }}
            class={`absolute inset-y-0 right-10 pr-1 flex items-center ${utils.textTertiary} hover:${utils.textSecondary} ${animations.colorTransition}`}
          >
            <Icon name="x-circle" size={20} />
          </button>
        </Show>

        <button
          type="submit"
          class={`absolute inset-y-0 right-0 pr-3 flex items-center ${utils.textTertiary} hover:${utils.textSecondary} ${animations.colorTransition}`}
        >
          <Icon name="magnifying-glass" size={20} />
        </button>
      </form>
    </div>
  );
}
