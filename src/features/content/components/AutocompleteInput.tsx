import { Show, For } from 'solid-js';

import { DISPLAY_LIMIT_SMALL } from '../../../shared/constants/ui';
import { useAutocomplete } from '../../../shared/hooks';
import type { AutocompleteOption } from '../../../shared/hooks/useAutocomplete';
import { forms, utils, cards, status, shadows } from '../../../shared/styles/tailwind-patterns';
import type { AutocompleteInputProps } from '../../../shared/types';

export default function AutocompleteInput(props: AutocompleteInputProps) {
  // Convert suggestions to the format expected by useAutocomplete
  // Filter out metadata as it doesn't match AutocompleteOption's index signature
  const autocompleteOptions = () =>
    props.suggestions.map((suggestion): AutocompleteOption => {
      const { id, label, value, category } = suggestion;
      return {
        id,
        label,
        value,
        ...(category && { category })
      };
    });

  const {
    inputValue,
    setInputValue,
    suggestions,
    highlightedIndex,
    handleKeyDown,
    selectOption,
    showSuggestions
  } = useAutocomplete(autocompleteOptions, {
    minCharacters: 0,
    get maxResults() { return props.maxResults ?? DISPLAY_LIMIT_SMALL; },
    allowCustomValues: true
  });

  const handleInputChange = (value: string) => {
    setInputValue(value);
    props.onInputChange(value);
  };

  const handleSuggestionSelect = (suggestion: AutocompleteOption) => {
    selectOption(suggestion);
    // Find the original suggestion from props to pass back with full metadata
    const originalSuggestion = props.suggestions.find(s => s.id === suggestion.id);
    if (originalSuggestion) {
      props.onSelect(originalSuggestion);
    }
  };

  return (
    <div class="relative" data-autocomplete-container>
      <Show when={props.label}>
        <label class={forms.inputLabel}>
          {props.label}
        </label>
      </Show>

      <input
        type="text"
        value={inputValue()}
        onInput={(e) => handleInputChange(e.currentTarget.value)}
        onKeyDown={handleKeyDown}
        placeholder={props.placeholder}
        aria-label={(() => {
          if (props.label) {return props.label;}
          if (props.placeholder) {return props.placeholder;}
          return 'Search';
        })()}
        class={`${forms.inputBase} ${forms.inputFocus}`}
        disabled={props.loading}
      />

      <Show when={showSuggestions()}>
        <div class={`absolute z-10 w-full mt-1 ${cards.background} border ${cards.border} rounded-md ${shadows.floating} max-h-60 overflow-auto`}>
          <For each={suggestions()}>
            {(suggestion, index) => (
              <button
                type="button"
                onClick={() => handleSuggestionSelect(suggestion)}
                aria-label={`Select ${suggestion.label}`}
                class={`w-full px-3 py-2 text-left ${utils.hoverBackground} ${
                  index() === highlightedIndex() ?
                    `${status.info}` :
                    `${utils.textPrimary}`
                } border-b last:border-b-0 ${cards.border}`}
              >
                {suggestion.label}
                <Show when={'category' in suggestion && suggestion.category}>
                  <span class={`text-xs ${utils.textTertiary} ml-2`}>
                    {suggestion.category as string}
                  </span>
                </Show>
              </button>
            )}
          </For>
        </div>
      </Show>

      <Show when={props.loading}>
        <div class="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600" />
        </div>
      </Show>
    </div>
  );
}
