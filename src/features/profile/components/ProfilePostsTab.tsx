import { createMemo } from 'solid-js';
import type { Component } from 'solid-js';

import type { PostWithRelations } from '../../../lib/services/postService';
import { ContentFeed } from '../../../shared/components/ContentFeed';
import { EMPTY_STATE_POSTS_OWNER } from '../../../shared/constants/emptyStates';
import type { ContentData, PostData } from '../../../shared/types/content';
import { toContentType, toInteractionType, hasOriginalPost } from '../../../shared/types/content';
import { ContentPost } from '../../content';

interface ProfilePostsTabProps {
  posts: PostWithRelations[];
  loading: boolean;
  onPostDeleted: (postId: string) => void;
}

// Extended ContentData type that includes the original post for rendering
interface PostContentItem extends ContentData {
  _originalPost: PostData;
}

const ProfilePostsTab: Component<ProfilePostsTabProps> = (props) => {
  // Transform PostWithRelations to items that satisfy ContentFeed's ContentData requirement
  // Memoized to avoid recreating array on every render when props.posts hasn't changed
  const transformedPosts = createMemo((): PostContentItem[] => {
    return props.posts.map(post => {
      const contentType = toContentType(post.content.type);
      const interactionType = toInteractionType(post.actionType);

      const postData: PostData = {
        id: post.id.toString(),
        user: {
          id: post.user.id,
          name: post.user.name,
          handle: post.user.handle
        },
        content: {
          id: post.content.id,
          title: post.content.title,
          ...(post.content.description && { description: post.content.description }),
          type: contentType,
          ...(post.content.url && { url: post.content.url }),
          ...(post.content.coverImage && { coverImage: post.content.coverImage }),
          ...(post.content.author && {
            author: {
              id: post.content.author.id,
              name: post.content.author.name
            }
          }),
          domain: post.content.domain?.name,
          // Required UI state fields for ContentData
          inLibrary: false,
          hasRead: false,
          wantToRead: false
        },
        timestamp: post.createdAt.toISOString(),
        createdAt: post.createdAt.toISOString(),
        interactionType,
        actionType: interactionType
      };

      return {
        id: post.content.id,
        title: post.content.title,
        type: contentType,
        inLibrary: false,
        hasRead: false,
        wantToRead: false,
        _originalPost: postData,
      };
    });
  });

  return (
    <ContentFeed
      items={transformedPosts()}
      loading={props.loading}
      renderItem={(item) => {
        if (!hasOriginalPost(item)) {
          return null;
        }
        const post = item._originalPost;
        return (
          <ContentPost
            post={post}
            onPostDeleted={() => {
              props.onPostDeleted(post.id);
            }}
          />
        );
      }}
      emptyState={EMPTY_STATE_POSTS_OWNER}
    />
  );
};

export default ProfilePostsTab;
