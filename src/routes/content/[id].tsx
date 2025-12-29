import { useParams } from '@solidjs/router';
import { createSignal, onMount, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import FullContent from '../../features/content/FullContent';
import { currentUser } from '../../shared/auth';
import { useContentActions } from '../../shared/stores/contentStore';
import type { ContentData } from '../../shared/types/content';

function ContentDetailContent() {
  const params = useParams();
  const contentActions = useContentActions();
  const user = currentUser;
  const [content, setContent] = createSignal<ContentData | null>(null);
  const [loading, setLoading] = createSignal(true);

  async function fetchData() {
    if (!params.id) {
      return;
    }

    setLoading(true);
    const contentResponse = await apiClient.getContent(params.id);

    // Transform ContentItem to ContentData
    const contentData: ContentData = {
      id: contentResponse.id,
      title: contentResponse.title,
      author: contentResponse.author,
      authors: contentResponse.authors,
      type: contentResponse.type ?? contentResponse.contentType,
      description: contentResponse.description,
      url: contentResponse.url ?? contentResponse.contentUrl,
      coverImage: contentResponse.coverImage ?? contentResponse.thumbnailUrl,
      readingTime: contentResponse.readingTime,
      pages: contentResponse.pages,
      domain: contentResponse.domain,
      publishedDate: contentResponse.publishedDate,
      // Default UI state values (these would normally come from user's library state)
      inLibrary: false,
      hasRead: false,
      wantToRead: false,
      readingStatus: null
    };

    setContent(contentData);
    setLoading(false);
  }

  const handleContentUpdate = (updatedContent: ContentData) => {
    setContent(updatedContent);
    // Also update the content in the store (convert to SimpleContent)
    contentActions().updateContent(updatedContent.id, {
      id: updatedContent.id,
      title: updatedContent.title,
      type: updatedContent.type,
      url: updatedContent.url,
      domain: updatedContent.domain,
      authors: updatedContent.authors,
      publishedDate: updatedContent.publishedDate,
      readingTime: updatedContent.readingTime
    });
  };

  onMount(() => {
    fetchData().catch((error) => {
      console.error('Failed to fetch content:', error);
      setLoading(false);
    });
  });

  return (
    <div class="max-w-content mx-auto">
        {/* Loading State */}
        <Show when={loading()}>
          <div class="flex items-center justify-center p-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
            <span class="ml-3 text-text-secondary">Loading content...</span>
          </div>
        </Show>

        {/* Content Display */}
        <Show when={!loading() && content()}>
          <FullContent
            content={content() ?? ({} as ContentData)}
            user={user()}
            onContentUpdate={handleContentUpdate}
          />
        </Show>
    </div>
  );
}

export default function ContentDetailPage() {
  return <ContentDetailContent />;
}
