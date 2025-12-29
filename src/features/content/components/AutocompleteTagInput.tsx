import { Show, For } from 'solid-js';

import { DISPLAY_LIMIT_SMALL } from '../../../shared/constants/ui';
import { useAutocomplete } from '../../../shared/hooks';
import { utils, cards, shadows, animations, forms, typography } from '../../../shared/styles/tailwind-patterns';
import type { AutocompleteTagInputProps } from '../../../shared/types';

// Helper component for tag display
function TagDisplay(props: {
  tags: Array<{ id: string; label: string; value: string }>;
  onRemove: (id: string) => void;
}) {
  return (
    <Show when={props.tags.length > 0}>
      <div class="flex flex-wrap gap-2 mb-2">
        <For each={props.tags}>
          {(tag) => (
            <span class={`inline-flex items-center px-2 py-1 rounded-full ${typography.smallText} ` +
              `${cards.background} border ${cards.border} ${utils.textPrimary}`}>
              {tag.label}
              <button
                type="button"
                onClick={() => props.onRemove(tag.id)}
                class={`ml-1 hover:${utils.textSecondary} ${animations.colorTransition}`}
              >
                ×
              </button>
            </span>
          )}
        </For>
      </div>
    </Show>
  );
}

// Helper component for suggestions dropdown
function SuggestionsDropdown(props: {
  suggestions: Array<{ id: string; label: string; value: string }>;
  highlightedIndex: number;
  inputValue: string;
  onSelect: (suggestion: { id: string; label: string; value: string }) => void;
  onAddCustom: () => void;
}) {
  return (
    <Show when={props.suggestions.length > 0}>
      <div class={`absolute z-10 w-full mt-1 ${cards.background} border ` +
        `${cards.border} rounded-md ${shadows.lg} max-h-60 overflow-auto`}>
        <For each={props.suggestions}>
          {(suggestion, index) => (
            <button
              type="button"
              onClick={() => props.onSelect(suggestion)}
              class={`w-full px-3 py-2 text-left ${animations.colorTransition} ${
                index() === props.highlightedIndex ?
                  `bg-primary-50 dark:bg-primary-900/20 ${utils.textPrimary}` :
                  `${utils.hoverBackground} ${utils.textPrimary}`
              } border-b last:border-b-0 ${cards.border}`}
            >
              {suggestion.label}
            </button>
          )}
        </For>

        <Show when={props.inputValue.trim() &&
          !props.suggestions.some(s => s.value === props.inputValue.trim())}>
          <button
            type="button"
            onClick={() => {
              props.onAddCustom();
            }}
            class={`w-full px-3 py-2 text-left ${animations.colorTransition} ` +
              `${utils.hoverBackground} ${utils.textSecondary} italic border-t ` +
              `${cards.border}`}
          >
            Add "{props.inputValue.trim()}"
          </button>
        </Show>
      </div>
    </Show>
  );
}

export default function AutocompleteTagInput(props: AutocompleteTagInputProps) {
  const placeholderText = 'Type to search or add new...';

  // Convert string suggestions to autocomplete options
  const {
    inputValue,
    setInputValue,
    selectedValues,
    suggestions,
    highlightedIndex,
    handleKeyDown,
    selectOption,
    removeSelection,
    showSuggestions
  } = useAutocomplete(
    () => props.suggestions.map((suggestion: string, index: number) => ({
      id: `tag-${index}`,
      label: suggestion,
      value: suggestion
    })),
    {
      minCharacters: 0,
      maxResults: DISPLAY_LIMIT_SMALL,
      placeholder: placeholderText,
      allowCustomValues: true,
      multiSelect: true
    }
  );

  // Update parent when tags change
  const handleTagsChange = () => {
    props.onTagsChange?.(selectedValues().map(v => v.value));
  };

  const handleAddTag = () => {
    if (inputValue().trim()) {
      const newTag = {
        id: `custom-${Date.now()}`,
        label: inputValue().trim(),
        value: inputValue().trim()
      };
      selectOption(newTag);
      handleTagsChange();
    }
  };

  return (
    <div class="relative" data-autocomplete-container>
      <TagDisplay
        tags={selectedValues()}
        onRemove={removeSelection}
      />

      {/* Input Field */}
      <div class="relative">
        <input
          type="text"
          value={inputValue()}
          onInput={(e) => setInputValue(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !showSuggestions()) {
              e.preventDefault();
              handleAddTag();
            } else {
              handleKeyDown(e);
            }
          }}
          placeholder={props.placeholder ?? placeholderText}
          aria-label={props.placeholder ?? placeholderText}
          class={`${forms.inputBase} ${forms.inputFocus}`}
          {...(props.maxTags ? {} : { maxLength: 100 })}
        />

        <Show when={props.maxTags && selectedValues().length >= props.maxTags}>
          <div class={'absolute right-3 top-1/2 transform -translate-y-1/2 ' +
            `${typography.smallText} ${utils.textTertiary}`}>
            Max {props.maxTags} tags
          </div>
        </Show>
      </div>

      <SuggestionsDropdown
        suggestions={suggestions()}
        highlightedIndex={highlightedIndex()}
        inputValue={inputValue()}
        onSelect={selectOption}
        onAddCustom={handleAddTag}
      />
    </div>
  );
}
