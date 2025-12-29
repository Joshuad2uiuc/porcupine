import { createSignal, createMemo, createEffect, onCleanup } from 'solid-js';

export interface AutocompleteOption {
  id: string;
  label: string;
  value: string;
  isCustom?: boolean;
  [key: string]: string | number | boolean | undefined;
}

export interface AutocompleteConfig {
  minCharacters?: number;
  maxResults?: number;
  debounceMs?: number;
  placeholder?: string;
  allowCustomValues?: boolean;
  multiSelect?: boolean;
}

interface KeyboardHandlerOptions {
  suggestions: () => AutocompleteOption[];
  highlightedIndex: () => number;
  setHighlightedIndex: (value: number) => void;
  setIsOpen: (value: boolean) => void;
  selectOption: (option: AutocompleteOption) => void;
  selectCustomValue: (value: string) => void;
  allowCustomValues: boolean;
  inputValue: () => string;
}

// Helper function to create keyboard handler
function createKeyboardHandler(options: KeyboardHandlerOptions) {
  const {
    suggestions,
    highlightedIndex,
    setHighlightedIndex,
    setIsOpen,
    selectOption,
    selectCustomValue,
    allowCustomValues,
    inputValue
  } = options;

  return (e: KeyboardEvent) => {
    const suggestionList = suggestions();

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(Math.min(highlightedIndex() + 1, suggestionList.length - 1));
        break;

      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(Math.max(highlightedIndex() - 1, -1));
        break;

      case 'Enter': {
        e.preventDefault();
        const currentIndex = highlightedIndex();
        if (currentIndex >= 0 && currentIndex < suggestionList.length) {
          const selectedOption = suggestionList.find((_, index) => index === currentIndex);
          if (selectedOption) {
            selectOption(selectedOption);
          }
        } else if (allowCustomValues && inputValue().trim()) {
          selectCustomValue(inputValue().trim());
        }
        break;
      }

      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;

      case 'Tab':
        setIsOpen(false);
        break;
    }
  };
}

// Helper function to setup click outside handler
function setupClickOutsideHandler(
  isOpen: () => boolean,
  setIsOpen: (value: boolean) => void
) {
  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as Element;
    if (!target.closest('[data-autocomplete-container]')) {
      setIsOpen(false);
    }
  };

  // Set up click outside listener
  createEffect(() => {
    if (isOpen()) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
  });

  onCleanup(() => {
    document.removeEventListener('mousedown', handleClickOutside);
  });
}

// Helper function to setup input debouncing
function setupDebounce(
  inputValue: () => string,
  setDebouncedQuery: (value: string) => void,
  debounceMs: number
) {
  let debounceTimeout: ReturnType<typeof setTimeout>;
  createEffect(() => {
    const value = inputValue();
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      setDebouncedQuery(value);
    }, debounceMs);
  });

  onCleanup(() => clearTimeout(debounceTimeout));
}

// Helper function to filter suggestions
function createSuggestionsFilter(
  options: () => AutocompleteOption[],
  debouncedQuery: () => string,
  selectedValues: () => AutocompleteOption[],
  minCharacters: number,
  maxResults: number,
  multiSelect: boolean
) {
  // Variable needed for SolidJS reactivity analysis
  // eslint-disable-next-line sonarjs/prefer-immediate-return
  const filteredSuggestions = createMemo(() => {
    const query = debouncedQuery().toLowerCase().trim();

    if (query.length < minCharacters) {
      return [];
    }

    const allOptions = options();
    const selected = selectedValues();

    // Filter out already selected options in multi-select mode
    const availableOptions = multiSelect ?
      allOptions.filter(option => !selected.some(s => s.id === option.id)) :
      allOptions;

    const filtered = availableOptions.filter(option =>
      option.label.toLowerCase().includes(query) ||
      option.value.toLowerCase().includes(query)
    );

    return filtered.slice(0, maxResults);
  });

  return filteredSuggestions;
}

// Helper function to create selection handlers
function createSelectionHandlers(
  multiSelect: boolean,
  setSelectedValues: (fn: (prev: AutocompleteOption[]) => AutocompleteOption[]) => void,
  setInputValue: (value: string) => void,
  setIsOpen: (value: boolean) => void,
  setHighlightedIndex: (value: number) => void
) {
  const selectOption = (option: AutocompleteOption) => {
    if (multiSelect) {
      setSelectedValues(prev => [...prev, option]);
      setInputValue('');
    } else {
      setSelectedValues(() => [option]);
      setInputValue(option.label);
    }
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const selectCustomValue = (value: string) => {
    const customOption: AutocompleteOption = {
      id: `custom-${Date.now()}`,
      label: value,
      value: value,
      isCustom: true
    };
    selectOption(customOption);
  };

  return { selectOption, selectCustomValue };
}

export function useAutocomplete(
  options: () => AutocompleteOption[],
  config: AutocompleteConfig = {}
) {
  const {
    minCharacters = 1,
    maxResults = 10,
    debounceMs = 300,
    allowCustomValues = false,
    multiSelect = false
  } = config;

  const [inputValue, setInputValue] = createSignal('');
  const [selectedValues, setSelectedValues] = createSignal<AutocompleteOption[]>([]);
  const [isOpen, setIsOpen] = createSignal(false);
  const [highlightedIndex, setHighlightedIndex] = createSignal(-1);
  const [debouncedQuery, setDebouncedQuery] = createSignal('');

  // Setup debouncing for input
  // eslint-disable-next-line solid/reactivity -- Reactivity is handled inside setupDebounce
  setupDebounce(inputValue, setDebouncedQuery, debounceMs);

  // Filter and limit suggestions
  const suggestions = createSuggestionsFilter(
    options,
    debouncedQuery,
    selectedValues,
    minCharacters,
    maxResults,
    multiSelect
  );

  // Create selection handlers
  const { selectOption, selectCustomValue } = createSelectionHandlers(
    multiSelect,
    setSelectedValues,
    setInputValue,
    setIsOpen,
    setHighlightedIndex
  );

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setIsOpen(true);
    setHighlightedIndex(-1);
  };

  const removeSelection = (optionId: string) => {
    setSelectedValues(prev => prev.filter(option => option.id !== optionId));
  };

  const clearSelections = () => {
    setSelectedValues([]);
    setInputValue('');
  };

  // Wrap keyboard handler creation to ensure reactivity tracking
  const handleKeyDown = (() => {
    // Access suggestions in tracked scope
    const getSuggestions = () => suggestions();
    return createKeyboardHandler({
      suggestions: getSuggestions,
      highlightedIndex,
      setHighlightedIndex,
      setIsOpen,
      selectOption,
      selectCustomValue,
      allowCustomValues,
      inputValue
    });
  })();

  createEffect(() => {
    // Track isOpen to ensure reactivity - setup click outside handler
    setupClickOutsideHandler(isOpen, setIsOpen);
  });

  return {
    inputValue,
    setInputValue: handleInputChange,
    selectedValues,
    suggestions,
    isOpen,
    setIsOpen,
    highlightedIndex,
    handleKeyDown,
    selectOption,
    removeSelection,
    clearSelections,
    showSuggestions: () => suggestions().length > 0 && isOpen()
  };
}