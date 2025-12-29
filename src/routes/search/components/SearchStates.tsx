import type { Component, Accessor } from 'solid-js';

import { utils, cards, status, typography } from '../../../shared/styles/tailwind-patterns';

export const SearchLoadingState: Component = () => {
  return (
    <div class="flex flex-col items-center justify-center p-8">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4" />
      <p class={utils.textSecondary}>Searching...</p>
    </div>
  );
};

interface SearchErrorStateProps {
  error: string;
}

export const SearchErrorState: Component<SearchErrorStateProps> = (props) => {
  return (
    <div class="p-6 text-center">
      <div class={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900 ${status.errorText} mb-4`}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 class={`${typography.headingLg} ${utils.textPrimary} mb-2`}>Search Error</h3>
      <p class={utils.textSecondary}>{props.error}</p>
    </div>
  );
};

interface SearchEmptyStateProps {
  query: Accessor<string>;
}

export const SearchEmptyState: Component<SearchEmptyStateProps> = (props) => {
  return (
    <div class="p-6 text-center">
      <div class={`inline-flex items-center justify-center w-16 h-16 rounded-full ${cards.background} ${utils.textTertiary} mb-4`}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 class={`${typography.headingLg} ${utils.textPrimary} mb-2`}>No Results Found</h3>
      <p class={utils.textSecondary}>
        We couldn't find any matches for "{props.query()}"
      </p>
      <div class="mt-4">
        <h4 class={`${typography.smallText} font-medium ${utils.textSecondary} mb-2`}>Suggestions:</h4>
        <ul class={`${typography.smallText} ${utils.textTertiary} list-disc list-inside`}>
          <li>Check for typos in your search</li>
          <li>Try using more general keywords</li>
          <li>Try different filters</li>
        </ul>
      </div>
    </div>
  );
};

export const SearchDefaultState: Component = () => {
  return (
    <div class="p-6 text-center">
      <div class={`inline-flex items-center justify-center w-16 h-16 rounded-full ${cards.background} ${utils.textTertiary} mb-4`}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 class={`${typography.headingLg} ${utils.textPrimary} mb-2`}>Search Content and Users</h3>
      <p class={utils.textSecondary}>
        Enter a search term to find content, books, articles, or users
      </p>
      <div class="mt-4">
        <h4 class={`${typography.smallText} font-medium ${utils.textSecondary} mb-2`}>Search tips:</h4>
        <ul class={`${typography.smallText} ${utils.textTertiary} list-disc list-inside`}>
          <li>Search for book titles, author names, or article titles</li>
          <li>Find other users by their name or handle</li>
          <li>Use quotes for exact phrases</li>
        </ul>
      </div>
    </div>
  );
};
