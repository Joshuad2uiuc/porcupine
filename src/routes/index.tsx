// External libraries
import { Show, createMemo } from 'solid-js';

// Internal modules
import { ContentPost, QuickCreatePost } from '../features/content';
import { ContentFeed } from '../shared/components/ContentFeed';
import { EMPTY_STATE_HOME_FEED } from '../shared/constants/emptyStates';
import { useFeedApi } from '../shared/hooks';
import { status, animations, typography } from '../shared/styles/tailwind-patterns';
import type { ContentData, PostData } from '../shared/types/content';
import { toContentType, hasOriginalPost } from '../shared/types/content';
import { ErrorLogger } from '../shared/utils/errorHandling';

// Extended ContentData type that includes the original post for rendering
interface PostContentItem extends ContentData {
  _originalPost: PostData;
}

/**
 * Safely extract a string from an unknown value
 */
function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

/**
 * Safely extract a boolean from an unknown value
 */
function asBoolean(value: unknown): boolean {
  return typeof value === 'boolean' ? value : false;
}

/**
 * Transform API posts to ContentFeed-compatible items
 * The API returns rich post data with nested content/user objects
 */
function transformPostsToFeedItems(rawPosts: unknown[]): PostContentItem[] {
  return rawPosts.map((post) => {
    const postRecord = post as Record<string, unknown>;
    const contentRecord = (postRecord.content ?? {}) as Record<string, unknown>;
    const contentId = asString(contentRecord.id);
    const postId = asString(postRecord.id);
    const contentType = asString(contentRecord.type);

    // Avoid chaining nullish coalescing by using intermediate variables
    const id = contentId ?? postId;

    return {
      id: id ?? '',
      title: asString(contentRecord.title) ?? '',
      type: toContentType(contentType),
      inLibrary: asBoolean(contentRecord.inLibrary),
      hasRead: asBoolean(contentRecord.hasRead),
      wantToRead: asBoolean(contentRecord.wantToRead),
      _originalPost: post,
    } as PostContentItem;
  });
}

export default function Home() {
  const { getFeed } = useFeedApi();
  const feedQuery = getFeed('following');

  // Non-tracked async function for feed refresh
  const handleFeedRefresh = async() => {
    await feedQuery.refetch();
  };

  // Log feed loading for debugging
  if (feedQuery.loading()) {
    ErrorLogger.info('Loading feed data', 'Home');
  }

  if (feedQuery.data()) {
    const data = feedQuery.data();
    const posts = Array.isArray(data) ? data : (data?.posts ?? []);
    ErrorLogger.info(`Loaded ${posts.length || 0} posts`, 'Home');
  }

  // Optimistically remove a post from the local feed state
  const handlePostDeleted = (postId: string) => {
    const currentData = feedQuery.data();
    if (!currentData) {
      return;
    }

    // FeedResponse should have posts array
    const posts = Array.isArray(currentData) ? currentData : currentData.posts;
    const updatedPosts = posts.filter((post: PostData) => post.id !== postId);

    // Update the local state immediately (optimistic update)
    feedQuery.setData(
      Array.isArray(currentData) ?
        { posts: updatedPosts } :
        { ...currentData, posts: updatedPosts }
    );
  };

  // Memoize transformed feed items to avoid recreating array on every render
  const feedItems = createMemo(() => {
    const data = feedQuery.data();
    if (!data) {
      return [];
    }
    const rawPosts = Array.isArray(data) ? data : data.posts;
    return transformPostsToFeedItems(rawPosts);
  });

  return (
    <div class="space-y-6">
      {/* Quick Create Post */}
      <QuickCreatePost
        onPostCreated={(_post) => {
          // Feed will be automatically refreshed by the component
        }}
        onContentCataloged={(_content) => {
          // Content was cataloged (no feed refresh needed for catalog-only)
        }}
        onFeedRefresh={handleFeedRefresh}
      />

      {/* Loading State */}
      <Show when={feedQuery.loading()}>
        <div class="flex justify-center py-6">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Error State */}
      <Show when={feedQuery.error()}>
        <div class={`${status.error} px-4 py-3 rounded-md`}>
          <p>{feedQuery.error()}</p>
          <button
            onClick={() => {
              feedQuery.refetch().catch(() => {
                // Error handled by component state
              });
            }}
            class={`mt-2 px-3 py-1 bg-red-600 text-white rounded-md ${typography.smallText} hover:bg-red-700 ${animations.colorTransition}`}
          >
            Retry
          </button>
        </div>
      </Show>

      {/* Feed Content */}
      <Show when={!feedQuery.loading() && !feedQuery.error() && feedQuery.data()}>
        <ContentFeed
          items={feedItems()}
          renderItem={(item) => {
            if (!hasOriginalPost(item)) {
              return null;
            }
            const post = item._originalPost;
            return (
              <ContentPost
                post={post}
                onPostDeleted={() => handlePostDeleted(post.id)}
              />
            );
          }}
          emptyState={EMPTY_STATE_HOME_FEED}
        />
      </Show>
    </div>
  );
}
