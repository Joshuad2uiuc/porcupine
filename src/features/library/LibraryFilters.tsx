import { Show, For } from 'solid-js';

import { Icon, Button } from '../../shared/components';
import { utils, cards, forms, buttons, shadows, typography } from '../../shared/styles/tailwind-patterns';

interface FilterOptions {
  status?: string;
  type?: string;
  author?: string;
  search?: string;
  publishedYear?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface LibraryFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  totalItems?: number;
}

// Helper component for filter header
function FilterHeader(props: {
  totalItems?: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}) {
  return (
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Icon name="filter" size={20} class={utils.textPrimary} />
        <h3 class={`font-semibold ${utils.textPrimary}`}>Filters & Sort</h3>
        <Show when={props.totalItems != null}>
          <span class={`${typography.smallText} px-2 py-1 rounded-full ` +
            'bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200'}>
            {props.totalItems} items
          </span>
        </Show>
      </div>
      <div class="flex items-center gap-2">
        <Show when={props.hasActiveFilters}>
          <Button
            onClick={props.onClearFilters}
            variant="ghost"
            size="sm"
            class={`${buttons.ghost} text-sm`}
          >
            <Icon name="x" size={14} class="mr-1" />
            Clear All
          </Button>
        </Show>
      </div>
    </div>
  );
}

// Helper component for filter input field
function FilterInput(props: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  class?: string;
}) {
  return (
    <div class={props.class}>
      <span class={`block text-sm font-medium mb-2 ${utils.textSecondary}`}>
        {props.label}
      </span>
      <input
        type="text"
        placeholder={props.placeholder}
        value={props.value}
        onInput={(e) => props.onChange(e.currentTarget.value)}
        aria-label={props.ariaLabel}
        class={`${forms.inputBase} ${forms.inputFocus} w-full text-sm`}
      />
    </div>
  );
}

// Helper component for filter select dropdown
function FilterSelect(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  ariaLabel: string;
}) {
  return (
    <div>
      <span class={`block text-sm font-medium mb-2 ${utils.textSecondary}`}>
        {props.label}
      </span>
      <select
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value)}
        aria-label={props.ariaLabel}
        class={`${forms.inputBase} ${forms.inputFocus} w-full text-sm`}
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

// Helper component for active filter badge
function ActiveFilterBadge(props: {
  label: string;
  value: string;
  color: string;
  onRemove: () => void;
}) {
  return (
    <span class={`inline-flex items-center gap-1 px-2 py-1 ${props.color} ` +
      'text-xs rounded-full'}>
      {props.label}: {props.value}
      <button
        onClick={() => props.onRemove()}
        class={'hover:bg-opacity-80 rounded-full p-0.5'}
      >
        <Icon name="x" size={12} />
      </button>
    </span>
  );
}

// Helper component for sort controls
function SortControls(props: {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  sortOptions: Array<{ value: string; label: string }>;
  onSortByChange: (value: string) => void;
  onSortOrderToggle: () => void;
}) {
  return (
    <div class={`flex items-center gap-4 pt-4 border-t ${cards.border}`}>
      <span class={`text-sm font-medium ${utils.textSecondary}`}>
        Sort by:
      </span>
      <div class="flex items-center gap-2">
        <select
          value={props.sortBy}
          onChange={(e) => props.onSortByChange(e.currentTarget.value)}
          aria-label="Sort by"
          class={`${forms.inputBase} ${forms.inputFocus} text-sm`}
        >
          <For each={props.sortOptions}>
            {(option) => (
              <option value={option.value}>{option.label}</option>
            )}
          </For>
        </select>
        <Button
          onClick={props.onSortOrderToggle}
          variant="ghost"
          size="sm"
          class={`${buttons.ghost} p-2`}
          title={`Sort ${props.sortOrder === 'asc' ? 'ascending' : 'descending'}`}
        >
          <Icon
            name={props.sortOrder === 'asc' ? 'arrow-up' : 'arrow-down'}
            size={16}
          />
        </Button>
      </div>
    </div>
  );
}

// Constants for filter options
const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'NONE', label: 'To Read' },
  { value: 'READING', label: 'Currently Reading' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'PARTIALLY_READ', label: 'Partially Read' },
  { value: 'COMPLETED', label: 'Completed' }
];

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'BOOK', label: 'Books' },
  { value: 'ARTICLE', label: 'Articles' },
  { value: 'PAPER', label: 'Papers' },
  { value: 'ESSAY', label: 'Essays' },
  { value: 'BLOG', label: 'Blogs' },
  { value: 'MAGAZINE', label: 'Magazines' },
  { value: 'NEWSPAPER', label: 'Newspapers' },
  { value: 'OTHER', label: 'Other' }
];

const sortOptions = [
  { value: 'addedAt', label: 'Date Added' },
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
  { value: 'publishedDate', label: 'Publication Date' }
];

// Helper component for active filters display
function ActiveFiltersDisplay(props: {
  filters: FilterOptions;
  statusOptions: Array<{ value: string; label: string }>;
  typeOptions: Array<{ value: string; label: string }>;
  onUpdateFilter: (key: keyof FilterOptions, value: string) => void;
}) {
  return (
    <div class={`pt-4 border-t ${cards.border}`}>
      <div class="flex flex-wrap items-center gap-2">
        <span class={`text-sm font-medium ${utils.textSecondary}`}>
          Active filters:
        </span>
        <Show when={props.filters.status}>
          <ActiveFilterBadge
            label="Status"
            value={props.statusOptions.find(opt => opt.value === props.filters.status)?.label ?? ''}
            color="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200"
            onRemove={() => props.onUpdateFilter('status', '')}
          />
        </Show>
        <Show when={props.filters.type}>
          <ActiveFilterBadge
            label="Type"
            value={props.typeOptions.find(opt => opt.value === props.filters.type)?.label ?? ''}
            color="bg-semantic-success-50 dark:bg-semantic-success-900 text-semantic-success-800 dark:text-semantic-success-200"
            onRemove={() => props.onUpdateFilter('type', '')}
          />
        </Show>
        <Show when={props.filters.author}>
          <ActiveFilterBadge
            label="Author"
            value={props.filters.author ?? ''}
            color="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
            onRemove={() => props.onUpdateFilter('author', '')}
          />
        </Show>
        <Show when={props.filters.publishedYear}>
          <ActiveFilterBadge
            label="Year"
            value={props.filters.publishedYear ?? ''}
            color="bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
            onRemove={() => props.onUpdateFilter('publishedYear', '')}
          />
        </Show>
        <Show when={props.filters.search}>
          <ActiveFilterBadge
            label='Search'
            value={`"${props.filters.search}"`}
            color={`${utils.accentBackground} ${utils.subtleBackground} ${utils.textPrimary}`}
            onRemove={() => props.onUpdateFilter('search', '')}
          />
        </Show>
      </div>
    </div>
  );
}

export function LibraryFilters(props: LibraryFiltersProps) {
  const updateFilter = (key: keyof FilterOptions, value: string) => {
    props.onFiltersChange({
      ...props.filters,
      [key]: value || null
    });
  };

  const clearFilters = () => {
    props.onFiltersChange({
      sortBy: 'addedAt',
      sortOrder: 'desc'
    });
  };

  const toggleSortOrder = () => {
    const newOrder = props.filters.sortOrder === 'asc' ? 'desc' : 'asc';
    updateFilter('sortOrder', newOrder);
  };

  const hasActiveFilters = () => {
    if (props.filters.status) {return true;}
    if (props.filters.type) {return true;}
    if (props.filters.author) {return true;}
    if (props.filters.search) {return true;}
    if (props.filters.publishedYear) {return true;}
    return false;
  };

  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-4 space-y-4`}>
      {/* Header with results count */}
      <FilterHeader
        totalItems={props.totalItems}
        hasActiveFilters={hasActiveFilters()}
        onClearFilters={clearFilters}
      />

      {/* Main filters grid */}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Search */}
        <FilterInput
          label="Search"
          placeholder="Search titles and descriptions..."
          value={props.filters.search ?? ''}
          onChange={(value) => updateFilter('search', value)}
          ariaLabel="Search"
          class="lg:col-span-2"
        />

        {/* Status filter */}
        <FilterSelect
          label="Status"
          value={props.filters.status ?? ''}
          onChange={(value) => updateFilter('status', value)}
          options={statusOptions}
          ariaLabel="Filter by status"
        />

        {/* Content type filter */}
        <FilterSelect
          label="Type"
          value={props.filters.type ?? ''}
          onChange={(value) => updateFilter('type', value)}
          options={typeOptions}
          ariaLabel="Filter by type"
        />

        {/* Author filter */}
        <FilterInput
          label="Author"
          placeholder="Author name..."
          value={props.filters.author ?? ''}
          onChange={(value) => updateFilter('author', value)}
          ariaLabel="Filter by author"
        />

        {/* Publication year filter */}
        <FilterInput
          label="Year"
          placeholder="2023"
          value={props.filters.publishedYear ?? ''}
          onChange={(value) => updateFilter('publishedYear', value)}
          ariaLabel="Filter by year"
        />
      </div>

      {/* Sort controls */}
      <SortControls
        sortBy={props.filters.sortBy ?? 'addedAt'}
        sortOrder={props.filters.sortOrder ?? 'desc'}
        sortOptions={sortOptions}
        onSortByChange={(value) => updateFilter('sortBy', value)}
        onSortOrderToggle={toggleSortOrder}
      />

      {/* Active filters display */}
      <Show when={hasActiveFilters()}>
        <ActiveFiltersDisplay
          filters={props.filters}
          statusOptions={statusOptions}
          typeOptions={typeOptions}
          onUpdateFilter={updateFilter}
        />
      </Show>
    </div>
  );
}
