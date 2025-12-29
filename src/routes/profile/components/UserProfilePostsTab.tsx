import type { ActionType } from '@prisma/client';
import { createMemo, lazy } from 'solid-js';
import type { Component } from 'solid-js';

import { ContentFeed } from '../../../shared/components/ContentFeed';
import { typography } from '../../../shared/styles/tailwind-patterns';
import { actionTypeFromSchema, type ContentType, type ContentData } from '../../../shared/types/content';
import type { UserPostResponse } from '../[id]';

const ContentPost = lazy(() => import('../../../features/content').then(m => ({ default: m.ContentPost })));

interface UserProfilePostsTabProps {
  posts: UserPostResponse[];
  loading: boolean;
  onPostDeleted: (postId: string) => void;
}

// Extended ContentData type that includes the original post for rendering
interface PostContentItem extends ContentData {
  _originalPost: UserPostResponse;
}

const UserProfilePostsTab: Component<UserProfilePostsTabProps> = (props) => {
  // Transform posts to include ContentData shape for ContentFeed
  // Store original post for custom rendering
  const items = createMemo((): PostContentItem[] =>
    props.posts.map((post) => ({
      id: post.content.id,
      title: post.content.title,
      type: post.content.type as ContentData['type'],
      inLibrary: false,
      hasRead: false,
      wantToRead: false,
      // Store the original post for custom rendering
      _originalPost: post,
    }))
  );

  return (
    <>
      <h1 class={`${typography.pageTitle} mb-6`}>Posts</h1>

      <ContentFeed
        items={items()}
        loading={props.loading}
        gap="sm"
        renderItem={(item) => {
          const post = (item as PostContentItem)._originalPost;
          return (
            <ContentPost
              post={{
                id: String(post.id),
                user: {
                  id: post.user.id,
                  name: post.user.name,
                  handle: post.user.handle,
                  avatar: post.user.avatar,
                },
                content: {
                  id: post.content.id,
                  title: post.content.title,
                  author: post.content.author,
                  type: post.content.type as ContentType,
                  description: post.content.description,
                  url: post.content.url,
                  coverImage: post.content.coverImage,
                  readingTime: post.content.readingTime,
                  pages: post.content.pages,
                  domain: post.content.domain?.name,
                  publishedDate: post.content.publishedDate,
                  firstCatalogedBy: post.content.firstCatalogedBy,
                  inLibrary: false,
                  hasRead: false,
                  wantToRead: false,
                },
                timestamp: post.createdAt,
                interactionType: actionTypeFromSchema(post.actionType as ActionType),
              }}
              onPostDeleted={() => {
                props.onPostDeleted(post.id);
              }}
            />
          );
        }}
        emptyState={{
          icon: 'pencil',
          title: 'No posts yet',
          description: "This user hasn't shared any posts",
        }}
      />
    </>
  );
};

export default UserProfilePostsTab;
