import { useParams } from '@solidjs/router';
import { createSignal, onMount, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import { ContentPost } from '../../features/content';
import { utils, status, typography } from '../../shared/styles/tailwind-patterns';
import type { PostData, ContentType, InteractionType } from '../../shared/types/content';

// Type for the API response from /posts/[id]
interface PostApiResponse {
  id: number;
  userId: string;
  contentId: string;
  actionType: string;
  note?: string;
  createdAt: string;
  content: {
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    coverImage?: string;
    readingTime?: number;
    pages?: number;
    domainId?: string;
    publishedDate?: string;
    firstCatalogedBy?: string;
    author?: { id: string; name: string };
    domain?: { id: string; name: string };
  };
  user: {
    id: string;
    name: string;
    handle: string;
    avatar?: string;
  };
}

// Helper function to transform API response to PostData
function transformPostData(data: PostApiResponse): PostData {
  return {
    id: data.id.toString(),
    user: {
      id: data.user.id,
      name: data.user.name,
      handle: data.user.handle,
      avatar: data.user.avatar
    },
    content: {
      id: data.content.id,
      title: data.content.title,
      description: data.content.description,
      type: data.content.type as ContentType,
      url: data.content.url,
      coverImage: data.content.coverImage,
      readingTime: data.content.readingTime,
      pages: data.content.pages,
      domain: data.content.domain?.name,
      publishedDate: data.content.publishedDate,
      firstCatalogedBy: data.content.firstCatalogedBy,
      inLibrary: false,
      hasRead: false,
      wantToRead: false,
      readingStatus: null
    },
    timestamp: data.createdAt,
    createdAt: data.createdAt,
    interactionType: data.actionType as InteractionType,
    actionType: data.actionType as InteractionType
  };
}

// Helper component for loading state
function LoadingState() {
  return (
    <div class="flex items-center justify-center p-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      <span class={`ml-3 ${utils.textSecondary}`}>Loading post...</span>
    </div>
  );
}

// Helper component for error state
function ErrorState(props: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div class="text-center p-12">
      <div class={`${status.errorText} ${typography.sectionTitle} mb-4`}>
        {props.error}
      </div>
      <button
        onClick={() => {
          props.onRetry();
        }}
        class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}

function ContentPostContent() {
  const params = useParams();
  const [post, setPost] = createSignal<PostData | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  async function fetchPost() {
    if (!params.id) {
      setError('Post ID is required');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    apiClient.getPost(params.id)
      .then((postData) => {
        const data = postData as unknown as PostApiResponse;
        const transformedPost = transformPostData(data);
        setPost(transformedPost);
        setLoading(false);
      })
      .catch((error_) => {
        setError(error_ instanceof Error ? error_.message : 'Failed to fetch post');
        setLoading(false);
      });
  }

  onMount(() => {
    fetchPost().catch(() => {
      // Error handled by component state
    });
  });

  return (
    <div class={`min-h-screen ${utils.pageBackground} py-8`}>
      <div class="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
        {/* Loading State */}
        <Show when={loading()}>
          <LoadingState />
        </Show>

        {/* Error State */}
        <Show when={!loading() && error()}>
          <ErrorState
            error={error() ?? ''}
            onRetry={() => {
              fetchPost().catch(() => {
                // Error handled by component state
              });
            }}
          />
        </Show>

        {/* Post Content */}
        <Show when={!loading() && post() && !error()}>
          <div class="space-y-6">
            {/* Post Component */}
            <div class="max-w-reading mx-auto">
              <Show when={post()}>
                <ContentPost post={post() as PostData} />
              </Show>
            </div>

            {/* Back to Feed Link */}
            <div class="text-center pt-6">
              <a
                href="/"
                class="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 transition-colors"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Feed</span>
              </a>
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}

export default function ContentPostPage() {
  return <ContentPostContent />;
}
