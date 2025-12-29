import { useSearchParams } from '@solidjs/router';
import { createEffect, Show } from 'solid-js';

import { useSearch } from '../../features/search/hooks/useSearch';

import SearchInput from './components/SearchInput';
import SearchResults from './components/SearchResults';
import {
  SearchLoadingState,
  SearchErrorState,
  SearchEmptyState,
  SearchDefaultState
} from './components/SearchStates';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = typeof searchParams.q === 'string' ? searchParams.q : (searchParams.q?.[0] ?? '');
  const {
    query,
    search,
    isLoading,
    error,
    contentResults,
    userResults,
    searchStats
  } = useSearch(initialQuery);

  // Function to handle search and update URL
  const handleSearch = async(searchQuery: string) => {
    // Update URL with the search query
    setSearchParams({ q: searchQuery });

    if (!searchQuery.trim()) {
      return;
    }

    // Use the search hook
    await search(searchQuery, { type: 'all' });
  };

  // Initialize search with query parameter - run on first load and when params change
  createEffect(() => {
    const queryParam = searchParams.q;

    if (queryParam) {
      // Always search if there's a query param, regardless of current state
      // This ensures first-time searches work correctly
      handleSearch(queryParam as string).catch((error_) => {
        console.error('[SearchPage] handleSearch error:', error_);
      });
    }
  });

  const hasResults = () => {
    const stats = searchStats();
    return stats.contentTotal > 0 || stats.userTotal > 0;
  };

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Search Input */}
      <SearchInput
        query={query}
        onQueryChange={(newQuery) => setSearchParams({ q: newQuery })}
        onSearch={(searchQuery) => {
          handleSearch(searchQuery).catch(console.error);
        }}
        onClear={() => setSearchParams({ q: '' })}
      />

      {/* Loading State */}
      <Show when={isLoading()}>
        <SearchLoadingState />
      </Show>

      {/* Error State */}
      <Show when={!isLoading() && error()}>
        {(errorMessage) => (
          <SearchErrorState error={errorMessage()} />
        )}
      </Show>

      {/* Empty State */}
      <Show when={!isLoading() && !error() && !hasResults() && query().trim() !== ''}>
        <SearchEmptyState query={query} />
      </Show>

      {/* Default State - when no query is provided */}
      <Show when={!isLoading() && !error() && !hasResults() && query().trim() === ''}>
        <SearchDefaultState />
      </Show>

      {/* Results */}
      <Show when={!isLoading() && !error() && hasResults()}>
        <SearchResults
          query={query}
          contentResults={contentResults}
          userResults={userResults}
          isLoading={isLoading}
          error={error}
          searchStats={searchStats}
        />
      </Show>
    </div>
  );
}
