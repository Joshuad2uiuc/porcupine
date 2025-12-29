import type { Domain } from '@prisma/client';
import { createSignal, Show, For } from 'solid-js';

import { apiClient } from '../../../api/client';
import { forms, utils, cards, animations, shadows } from '../../../shared/styles/tailwind-patterns';

interface DomainAutocompleteInputProps {
  value: string;
  onInput: (value: string) => void;
  onSelect?: (domain: Domain) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
}

// Helper function to create keyboard handler
function createKeyboardHandler(
  suggestions: () => Domain[],
  showDropdown: () => boolean,
  highlightedIndex: () => number,
  setHighlightedIndex: (value: number) => void,
  setShowDropdown: (value: boolean) => void,
  handleSelect: (domain: Domain) => void
) {
  return (e: KeyboardEvent) => {
    const currentSuggestions = suggestions();

    if (!showDropdown() || currentSuggestions.length === 0) {return;}

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(Math.min(highlightedIndex() + 1, currentSuggestions.length - 1));
        break;

      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(Math.max(highlightedIndex() - 1, -1));
        break;

      case 'Enter': {
        e.preventDefault();
        const highlighted = highlightedIndex();
        if (highlighted >= 0 && highlighted < currentSuggestions.length) {
          const selectedDomain = currentSuggestions.at(highlighted);
          if (selectedDomain) {
            handleSelect(selectedDomain);
          }
        }
        break;
      }

      case 'Escape':
        setShowDropdown(false);
        setHighlightedIndex(-1);
        break;
    }
  };
}

// Helper component for suggestions dropdown
function SuggestionsDropdown(props: {
  suggestions: Domain[];
  highlightedIndex: number;
  onSelect: (domain: Domain) => void;
}) {
  return (
    <Show when={props.suggestions.length > 0}>
      <div class={`absolute z-20 w-full mt-1 ${cards.background} border ` +
        `${cards.border} rounded-lg ${shadows.floating} max-h-48 overflow-auto`}>
        <For each={props.suggestions}>
          {(domain, index) => (
            <button
              type="button"
              onClick={() => props.onSelect(domain)}
              aria-label={`Select domain ${domain.name}`}
              class={`w-full px-3 py-2 text-left ${animations.colorTransition} ${
                index() === props.highlightedIndex ?
                  `${utils.hoverBackground} ${utils.textPrimary}` :
                  `${utils.textPrimary} ${utils.hoverBackground}`
              } ${index() === 0 ? 'rounded-t-lg' : ''} ` +
              `${index() === props.suggestions.length - 1 ? 'rounded-b-lg' : ''} ` +
              `border-b last:border-b-0 ${cards.border}`}
            >
              <div class="flex items-center justify-between">
                <span class="font-medium">{domain.name}</span>
                <Show when={domain.type}>
                  <span class={`text-xs px-2 py-1 rounded ${utils.accentBackground} ` +
                    `text-gray-800 dark:bg-gray-700 ${utils.textSecondary}`}>
                    Website
                  </span>
                </Show>
              </div>
            </button>
          )}
        </For>
      </div>
    </Show>
  );
}

export default function DomainAutocompleteInput(
  props: DomainAutocompleteInputProps
) {
  const [suggestions, setSuggestions] = createSignal<Domain[]>([]);
  const [isLoading, setIsLoading] = createSignal(false);
  const [showDropdown, setShowDropdown] = createSignal(false);
  const [highlightedIndex, setHighlightedIndex] = createSignal(-1);

  // Debounced search function
  const DEBOUNCE_DELAY_MS = 300;
  const BLUR_DELAY_MS = 150;
  let searchTimeout: ReturnType<typeof setTimeout>;
  const debouncedSearch = (query: string) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      (async() => {
        if (query.trim().length > 0) {
          setIsLoading(true);
          const MAX_DOMAIN_RESULTS = 8;
          const domains = await apiClient.searchDomains(query, MAX_DOMAIN_RESULTS);
          setSuggestions(domains);
          setShowDropdown(domains.length > 0);
          setIsLoading(false);
        } else {
          setSuggestions([]);
          setShowDropdown(false);
        }
      })().catch(() => {});
    }, DEBOUNCE_DELAY_MS);
  };

  const handleInput = (value: string) => {
    props.onInput(value);
    setHighlightedIndex(-1);
    debouncedSearch(value);
  };

  const handleSelect = (domain: Domain) => {
    props.onInput(domain.name);
    props.onSelect?.(domain);
    setShowDropdown(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = createKeyboardHandler(
    suggestions,
    showDropdown,
    highlightedIndex,
    setHighlightedIndex,
    setShowDropdown,
    handleSelect
  );

  const handleBlur = () => {
    // Delay hiding dropdown to allow clicks on suggestions
    setTimeout(() => {
      setShowDropdown(false);
      setHighlightedIndex(-1);
    }, BLUR_DELAY_MS);
  };

  const handleFocus = () => {
    if (props.value.trim().length > 0 && suggestions().length > 0) {
      setShowDropdown(true);
    }
  };

  return (
    <div class="relative">
      <Show when={props.label}>
        <label class={`block text-sm font-medium ${utils.textSecondary} mb-2`}>
          {props.label}
        </label>
      </Show>

      <div class="relative">
        <input
          type="text"
          value={props.value}
          onInput={(e) => handleInput(e.currentTarget.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={props.placeholder}
          disabled={props.disabled}
          aria-label={(() => {
            if (props.label) {return props.label;}
            if (props.placeholder) {return props.placeholder;}
            return 'Search domains';
          })()}
          class={`${forms.inputBase} ${forms.inputFocus} w-full rounded-lg border ${animations.colorTransition}`}
        />

        <Show when={isLoading()}>
          <div class="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div class="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
          </div>
        </Show>
      </div>

      <Show when={showDropdown() && suggestions().length > 0}>
        <SuggestionsDropdown
          suggestions={suggestions()}
          highlightedIndex={highlightedIndex()}
          onSelect={handleSelect}
        />
      </Show>
    </div>
  );
}
