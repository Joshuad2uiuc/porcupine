import { Show } from 'solid-js';

import { ContentFeed } from '../../shared/components/ContentFeed';
import { EMPTY_STATE_SEARCH_RESULTS } from '../../shared/constants/emptyStates';
import { utils } from '../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../shared/types/content';
import { Content } from '../content';

interface ContentResultsProps {
  content: ContentData[];
  query: string;
  isLoading: boolean;
  error?: string;
  total?: number;
}

export default function ContentResults(props: ContentResultsProps) {
  return (
    <Show when={!props.isLoading && !props.error && props.content.length > 0}>
      <div class="space-y-4">
        <h3 class={`text-md font-medium ${utils.textSecondary}`}>
          Content ({props.total ?? props.content.length})
        </h3>
        <ContentFeed
          items={props.content}
          gap="sm"
          renderItem={(item) => (
            <Content item={item} />
          )}
          emptyState={EMPTY_STATE_SEARCH_RESULTS}
        />
      </div>
    </Show>
  );
}
