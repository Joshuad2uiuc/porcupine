import { createSignal } from 'solid-js';

import type { ContentData } from '../../../shared/types/content';
import type { UserData } from '../../../shared/types/user';
import { SearchService, type SearchResponse, type SearchFilters } from '../services/searchService';

export function useSearch(initialQuery?: string) {
  const [query, setQuery] = createSignal(initialQuery ?? '');
  const [searchResponse, setSearchResponse] = createSignal<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const search = async(searchQuery: string, filters?: SearchFilters) => {
    // Clear any previous errors
    setError(null);

    const validation = SearchService.validateQuery(searchQuery);
    if (!validation.isValid) {
      setError(validation.error ?? 'Invalid search query');
      return;
    }

    const normalizedQuery = SearchService.normalizeSearchQuery(searchQuery);
    setQuery(normalizedQuery);
    setIsLoading(true);

    const result = await SearchService.search(normalizedQuery, filters).then(
      (response) => ({ success: true as const, response }),
      (error_) => ({ success: false as const, error: error_ instanceof Error ? error_.message : 'Search failed' })
    );

    if (result.success) {
      setSearchResponse(result.response);
    } else {
      setError(result.error);
    }
    setIsLoading(false);
  };

  const clearSearch = () => {
    setQuery('');
    setSearchResponse(null);
    setError(null);
  };

  // Derived values
  const contentResults = (): ContentData[] => {
    const response = searchResponse();
    return response ? SearchService.convertToContentData(response) : [];
  };

  const userResults = (): UserData[] => {
    const response = searchResponse();
    return response ? SearchService.getUserResults(response) : [];
  };

  const searchStats = () => {
    const response = searchResponse();
    return response ? SearchService.getSearchStats(response) : {
      contentTotal: 0,
      userTotal: 0,
      total: 0,
      query: '',
      type: ''
    };
  };

  const hasResults = () => {
    const response = searchResponse();
    if (!response) {
      return false;
    }

    const hasContent = (response.contentResults?.length ?? 0) > 0;
    const hasUsers = (response.userResults?.length ?? 0) > 0;

    return hasContent || hasUsers;
  };

  return {
    query,
    setQuery,
    search,
    clearSearch,
    isLoading,
    error,
    searchResponse,
    contentResults,
    userResults,
    searchStats,
    hasResults
  };
}
