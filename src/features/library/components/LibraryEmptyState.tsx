import type { Component } from 'solid-js';

import { typography, utils } from '../../../shared/styles/tailwind-patterns';
import { getLibraryTextLower } from '../../../shared/utils/userTypeText';

interface LibraryEmptyStateProps {
  hasActiveFilters: boolean;
}

const LibraryEmptyState: Component<LibraryEmptyStateProps> = (props) => {
  return (
    <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div class={`w-16 h-16 rounded-full ${utils.accentBackground} flex items-center justify-center mb-4`}>
        <img
          src={`/icons/${props.hasActiveFilters ? 'funnel' : 'book-open'}.svg`}
          alt={props.hasActiveFilters ? 'Filter' : 'Book'}
          class="w-8 h-8 opacity-60"
        />
      </div>
      <h3 class={`${typography.headingLg} ${utils.textPrimary} mb-2`}>
        {props.hasActiveFilters ? 'No books match your filters' : `Your ${getLibraryTextLower()} is empty`}
      </h3>
      <p class={`${utils.textSecondary} max-w-md`}>
        {props.hasActiveFilters ?
          'Try adjusting your filters or clearing them to see more books' :
          `Content will appear here when you add books to your ${getLibraryTextLower()}`}
      </p>
    </div>
  );
};

export default LibraryEmptyState;
