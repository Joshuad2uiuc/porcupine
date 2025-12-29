import { createMemo } from 'solid-js';

import { ContentFeed } from '../../../shared/components/ContentFeed';
import { typography } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import { Content } from '../../content';

interface ContentResultsSectionProps {
  contentResults: ContentData[];
  contentTotal: number | undefined;
}

export function ContentResultsSection(props: ContentResultsSectionProps) {
  const contentCount = createMemo(() => {
    if (props.contentTotal != null) {
      return `(${props.contentTotal})`;
    }
    return `(${props.contentResults.length})`;
  });

  return (
    <div class="space-y-4">
      <h3 class={typography.subsectionTitle}>
        Content {contentCount()}
      </h3>
      <ContentFeed
        items={props.contentResults}
        renderItem={(item: ContentData) => (
          <Content item={item} />
        )}
      />
    </div>
  );
}
