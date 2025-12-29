import { createMemo } from 'solid-js';

import { ContentFeed } from '../../../shared/components/ContentFeed';
import type { ContentData, ContentType } from '../../../shared/types/content';
import { Content } from '../../content';
import type { SearchResultItem } from '../SearchResults';

interface LegacyResultsSectionProps {
  results: SearchResultItem[];
}

export function LegacyResultsSection(props: LegacyResultsSectionProps) {
  // Convert SearchResultItem to ContentData for ContentItem
  const convertToContentData = (result: SearchResultItem): ContentData => {
    return {
      id: result.id,
      title: result.title,
      type: (result.type as ContentType),
      ...(result.author && { author: { name: result.author } }),
      publishedDate: result.date,
      description: result.snippet,
      pages: result.pages,
      coverImage: result.coverImage,
      inLibrary: result.inLibrary ?? false,
      hasRead: result.hasRead ?? false,
      wantToRead: result.wantToRead ?? false
    };
  };

  // Memoized filtered and converted content results for legacy support
  const legacyContentResults = createMemo(() => {
    const contentTypes = ['article', 'blog', 'book', 'paper', 'BOOK', 'ARTICLE', 'BLOG', 'PAPER'];
    const filteredResults: ContentData[] = [];

    for (const result of props.results) {
      if (contentTypes.includes(result.type)) {
        filteredResults.push(convertToContentData(result));
      }
    }

    return filteredResults;
  });

  return (
    <div class="space-y-4">
      <ContentFeed
        items={legacyContentResults()}
        renderItem={(item: ContentData) => (
          <Content item={item} />
        )}
      />
    </div>
  );
}
