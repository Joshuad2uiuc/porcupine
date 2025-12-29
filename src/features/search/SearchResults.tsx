import { Show, createMemo } from 'solid-js';

import type { ContentData } from '../../shared/types/content';
import type { UserData } from '../../shared/types/user';

import { ContentResultsSection } from './components/ContentResultsSection';
import { LegacyResultsSection } from './components/LegacyResultsSection';
import { SearchEmptyState } from './components/SearchEmptyState';
import { SearchErrorState } from './components/SearchErrorState';
import { SearchLoadingState } from './components/SearchLoadingState';
import { SearchResultsHeader } from './components/SearchResultsHeader';
import { UserResultsSection } from './components/UserResultsSection';
import type { SearchFiltersState } from './SearchFilters';
import {
  hasAnyResults,
  getTotalResultsCount,
  shouldShowEmpty,
  shouldShowLegacyResults
} from './utils/searchHelpers';

export interface SearchResultItem {
  id: string;
  type: string;
  title: string;
  author: string;
  date: string;
  domain: string;
  snippet: string;
  prcId?: string;
  publisher?: string;
  pages?: number;
  coverImage?: string;
  inLibrary?: boolean;
  hasRead?: boolean;
  wantToRead?: boolean;
}

interface SearchResultsProps {
  results: SearchResultItem[];
  contentResults?: ContentData[];
  userResults?: UserData[];
  query: string;
  filters: SearchFiltersState;
  isLoading: boolean;
  error?: string;
  totalResults?: number;
  contentTotal?: number;
  userTotal?: number;
  onAddToLibrary?: (contentId: string) => void;
  onAddToQueue?: (contentId: string) => void;
  onAddToList?: (contentId: string) => void;
}

export default function SearchResults(props: SearchResultsProps) {
  const shouldShowResults = createMemo(() => {
    if (props.isLoading || props.error) {
      return false;
    }
    return hasAnyResults(props.contentResults, props.userResults, props.results);
  });

  const totalResults = createMemo(() => {
    return getTotalResultsCount(props.contentTotal, props.userTotal, props.results.length);
  });

  const shouldShowEmptyState = createMemo(() => {
    return shouldShowEmpty(
      props.isLoading,
      props.error,
      props.contentResults,
      props.userResults,
      props.results,
      props.query
    );
  });

  const showLegacy = createMemo(() => {
    return shouldShowLegacyResults(props.results, props.contentResults, props.userResults);
  });

  return (
    <div>
      {/* Loading State */}
      <Show when={props.isLoading}>
        <SearchLoadingState />
      </Show>

      {/* Error State */}
      <Show when={!props.isLoading && props.error}>
        <SearchErrorState error={props.error ?? ''} />
      </Show>

      {/* Empty State */}
      <Show when={shouldShowEmptyState()}>
        <SearchEmptyState query={props.query} />
      </Show>

      {/* Results */}
      <Show when={shouldShowResults()}>
        <div class="space-y-6">
          <SearchResultsHeader
            totalResults={totalResults()}
            query={props.query}
          />

          {/* User Results Section */}
          <Show when={props.userResults && props.userResults.length > 0 ? props.userResults : null}>
            {(userResults) => (
              <UserResultsSection
                userResults={userResults()}
                userTotal={props.userTotal}
              />
            )}
          </Show>

          {/* Content Results Section */}
          <Show when={props.contentResults && props.contentResults.length > 0 ? props.contentResults : null}>
            {(contentResults) => (
              <ContentResultsSection
                contentResults={contentResults()}
                contentTotal={props.contentTotal}
              />
            )}
          </Show>

          {/* Legacy Results (for backward compatibility) */}
          <Show when={showLegacy()}>
            <LegacyResultsSection results={props.results} />
          </Show>
        </div>
      </Show>
    </div>
  );
}
