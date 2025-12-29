import type { Component } from 'solid-js';

import { Button, Icon } from '../../../shared/components';
import { typography, buttons, utils } from '../../../shared/styles/tailwind-patterns';
import { getMyLibraryText } from '../../../shared/utils/userTypeText';

interface LibraryToolbarProps {
  showFilters: boolean;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  totalCount: number;
  onToggleFilters: () => void;
}

const LibraryToolbar: Component<LibraryToolbarProps> = (props) => {
  return (
    <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-3">
      <h1 class={`${typography.pageTitle}`}>{getMyLibraryText()}</h1>
      <div class="flex items-center gap-3">
        <Button
          onClick={props.onToggleFilters}
          variant="ghost"
          size="sm"
          class={`${buttons.ghost} ${typography.smallText} ${props.hasActiveFilters ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}
        >
          <Icon name="filter" size={16} class="mr-2" />
          Filters & Sort
          {props.hasActiveFilters && (
            <span class="ml-1 px-1.5 py-0.5 bg-primary-600 text-white text-xs rounded-full">
              {props.activeFilterCount}
            </span>
          )}
          <Icon name={props.showFilters ? 'chevron-up' : 'chevron-down'} size={14} class="ml-1" />
        </Button>
        <span class={`${typography.smallText} ${utils.textTertiary}`}>
          {props.totalCount} books
        </span>
      </div>
    </div>
  );
};

export default LibraryToolbar;
