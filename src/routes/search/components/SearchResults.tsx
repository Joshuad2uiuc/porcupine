import { lazy } from 'solid-js';
import type { Component, Accessor } from 'solid-js';

import { utils, typography } from '../../../shared/styles/tailwind-patterns';
import type { ContentData, UserData } from '../../../shared/types';

const UserResults = lazy(() => import('../../../features/search').then(m => ({ default: m.UserResults })));
const ContentResults = lazy(() => import('../../../features/search').then(m => ({ default: m.ContentResults })));

interface SearchResultsProps {
  query: Accessor<string>;
  contentResults: Accessor<ContentData[]>;
  userResults: Accessor<UserData[]>;
  isLoading: Accessor<boolean>;
  error: Accessor<string | null>;
  searchStats: Accessor<{ contentTotal: number; userTotal: number; }>;
}

const SearchResults: Component<SearchResultsProps> = (props) => {
  const totalResults = () => {
    const stats = props.searchStats();
    return stats.contentTotal + stats.userTotal;
  };

  return (
    <div class="space-y-6">
      <h2 class={`${typography.headingLg} ${utils.textPrimary} mb-4`}>
        {totalResults()} results for "{props.query()}"
      </h2>

      {/* User Results */}
      <UserResults
        users={props.userResults()}
        query={props.query()}
        isLoading={props.isLoading()}
        {...(props.error() ? { error: props.error() as string } : {})}
        total={props.searchStats().userTotal}
      />

      {/* Content Results */}
      <ContentResults
        content={props.contentResults()}
        query={props.query()}
        isLoading={props.isLoading()}
        {...(props.error() ? { error: props.error() as string } : {})}
        total={props.searchStats().contentTotal}
      />
    </div>
  );
};

export default SearchResults;
