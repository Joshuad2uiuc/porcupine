import { createSignal, For } from 'solid-js';

import { utils, cards, shadows, animations, forms, buttons } from '../../shared/styles/tailwind-patterns';

export interface SearchFiltersState {
  contentType: string[];
  domain: string[];
  dateRange: string;
  prcId: string;
}

interface SearchFiltersProps {
  onFilterChange: (filters: SearchFiltersState) => void;
  initialFilters?: Partial<SearchFiltersState>;
}

// Helper function to handle array filter changes
function handleArrayFilterChange(
  currentArray: string[],
  value: string
): string[] {
  return currentArray.includes(value) ?
    currentArray.filter(item => item !== value) :
    [...currentArray, value];
}

// Helper component for checkbox filter section
function CheckboxFilterSection(props: {
  title: string;
  options: Array<{ value: string; label: string }>;
  selectedValues: string[];
  onChange: (value: string) => void;
  idPrefix: string;
}) {
  return (
    <div>
      <h4 class={`text-sm font-medium mb-2 ${utils.textSecondary}`}>
        {props.title}
      </h4>
      <div class="space-y-2">
        <For each={props.options}>
          {(option) => (
            <label class="flex items-center">
              <input
                id={`${props.idPrefix}-${option.value}`}
                type="checkbox"
                class={`h-4 w-4 rounded ${forms.inputBase} ` +
                  `focus:ring-2 focus:ring-primary-500 ${animations.colorTransition}`}
                checked={props.selectedValues.includes(option.value)}
                onChange={() => props.onChange(option.value)}
                aria-label={option.label}
              />
              <span class={`ml-2 text-sm ${utils.textSecondary}`}>
                {option.label}
              </span>
            </label>
          )}
        </For>
      </div>
    </div>
  );
}

// Helper component for date range filter
function DateRangeFilter(props: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div>
      <h4 class={`text-sm font-medium mb-2 ${utils.textSecondary}`}>
        Date Range
      </h4>
      <select
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value)}
        class={`${forms.inputBase} ${forms.inputFocus} ${animations.colorTransition} ` +
          'block w-full'}
      >
        <For each={props.options}>
          {(option) => (
            <option value={option.value}>{option.label}</option>
          )}
        </For>
      </select>
    </div>
  );
}

// Helper component for PRC ID filter
function PrcIdFilter(props: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div class={`text-sm font-medium mb-2 ${utils.textSecondary}`}>
        PRC ID Quick Search
      </div>
      <input
        id="prc-id-search"
        type="text"
        placeholder="Enter PRC ID..."
        value={props.value}
        onInput={(e) => props.onChange(e.currentTarget.value)}
        class={`${forms.inputBase} ${forms.inputFocus} ${animations.colorTransition} ` +
          'block w-full'}
        aria-label="PRC ID Quick Search"
      />
      <p class={`mt-1 text-xs ${utils.textTertiary}`}>
        Example: PRC-2023-ABC123
      </p>
    </div>
  );
}

// Constants for filter options
const contentTypeOptions = [
  { value: 'article', label: 'Articles' },
  { value: 'blog', label: 'Blog Posts' },
  { value: 'book', label: 'Books' },
  { value: 'paper', label: 'Academic Papers' },
];

const domainOptions = [
  { value: 'nytimes.com', label: 'New York Times' },
  { value: 'medium.com', label: 'Medium' },
  { value: 'substack.com', label: 'Substack' },
  { value: 'guardian.com', label: 'The Guardian' },
];

const dateRangeOptions = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
  { value: 'all', label: 'All Time' },
];

const defaultFilters: SearchFiltersState = {
  contentType: [],
  domain: [],
  dateRange: 'all',
  prcId: '',
};

export default function SearchFilters(props: SearchFiltersProps) {
  const [filters, setFilters] = createSignal({
    ...defaultFilters,
    ...props.initialFilters,
  });

  const handleContentTypeChange = (type: string) => {
    const newTypes = handleArrayFilterChange(filters().contentType, type);
    const updatedFilters = { ...filters(), contentType: newTypes };
    setFilters(updatedFilters);
    props.onFilterChange(updatedFilters);
  };

  const handleDomainChange = (domain: string) => {
    const newDomains = handleArrayFilterChange(filters().domain, domain);
    const updatedFilters = { ...filters(), domain: newDomains };
    setFilters(updatedFilters);
    props.onFilterChange(updatedFilters);
  };

  const handleDateRangeChange = (value: string | string[]) => {
    const updatedFilters = {
      ...filters(),
      dateRange: value as string
    };
    setFilters(updatedFilters);
    props.onFilterChange(updatedFilters);
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    props.onFilterChange(defaultFilters);
  };

  return (
    <div class={`w-full rounded-lg p-4 space-y-4 ${cards.background} ${shadows.sm}`}>
      <div class="flex justify-between items-center">
        <h3 class={`text-lg font-medium ${utils.textPrimary}`}>Filters</h3>
        <button
          onClick={resetFilters}
          class={`${buttons.ghost} text-sm ${animations.colorTransition}`}
        >
          Reset
        </button>
      </div>

      {/* Content Type Filter */}
      <CheckboxFilterSection
        title="Content Type"
        options={contentTypeOptions}
        selectedValues={filters().contentType}
        onChange={handleContentTypeChange}
        idPrefix="content-type"
      />

      {/* Domain Filter */}
      <CheckboxFilterSection
        title="Domains"
        options={domainOptions}
        selectedValues={filters().domain}
        onChange={handleDomainChange}
        idPrefix="domain"
      />

      {/* Date Range Filter */}
      <DateRangeFilter
        value={filters().dateRange}
        onChange={handleDateRangeChange}
        options={dateRangeOptions}
      />

      {/* PRC ID Quick Search */}
      <PrcIdFilter
        value={filters().prcId}
        onChange={(value) => {
          const updatedFilters = {
            ...filters(),
            prcId: value
          };
          setFilters(updatedFilters);
          props.onFilterChange(updatedFilters);
        }}
      />
    </div>
  );
}
