import { Show, createSignal } from 'solid-js';
// Internal modules
import type { JSX } from 'solid-js';

import { apiClient } from '../../api/client';
import { currentUser } from '../../shared/auth';
import { Toast } from '../../shared/components';
import { TOAST_DURATION_DEFAULT } from '../../shared/constants/ui';
import { useContentActions } from '../../shared/stores/contentStore';
import { utils, cards, shadows, animations } from '../../shared/styles/tailwind-patterns';
import type {
  PostData,
  ContentActions,
  PostActions as PostActionsType,
  InteractionType
} from '../../shared/types/content';

import { PostActions, PostHeader } from './components';
import { Content } from './Content';

interface ContentPostProps {
  post: PostData;
  className?: string;
  onUserClick?: () => void;
  onContentActions?: ContentActions;
  onPostActions?: PostActionsType;
  onPostDeleted?: () => void;
}

// Convert database ActionType (uppercase) to frontend InteractionType (lowercase)
const convertActionTypeToInteractionType = (actionType: string): InteractionType => {
  if (!actionType) {return 'read';} // Default fallback

  const lowerActionType = actionType.toLowerCase();

  // Validate that it's a valid InteractionType
  if (['read', 'reading', 'wrote', 'published', 'queued', 'bought'].includes(lowerActionType)) {
    return lowerActionType as InteractionType;
  }

  // Fallback to 'read' for unknown action types
  return 'read';
};

export default function ContentPost(props: ContentPostProps): JSX.Element {
  const user = currentUser;
  const contentActions = useContentActions();
  const [showCopied, setShowCopied] = createSignal(false);
  const [isDeleting, setIsDeleting] = createSignal(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = createSignal(false);

  const handleUserClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (props.onUserClick) {
      props.onUserClick();
    }
  };

  const handleShareClick = async(e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const url = `${window.location.origin}/contentpost/${props.post.id}`;
    await navigator.clipboard.writeText(url);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), TOAST_DURATION_DEFAULT);
  };

  const handleDeleteClick = async(e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // eslint-disable-next-line no-alert
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);

    // Notify parent immediately to remove from UI (optimistic update)
    if (props.onPostDeleted) {
      props.onPostDeleted();
    }

    // Delete on server in background
    await apiClient.deletePost(props.post.id);

    // If the post has associated content, remove it from the content store
    if (props.post.content.id) {
      contentActions().removeContent(props.post.content.id);
    }

    setShowDeleteSuccess(true);
    setTimeout(() => setShowDeleteSuccess(false), TOAST_DURATION_DEFAULT);
    setIsDeleting(false);
  };

  // Check if current user can delete this post
  const canDelete = (): boolean => {
    const currentUserData = user();
    return !!(currentUserData && currentUserData.id === props.post.user.id);
  };

  return (
    <div
      class={`${cards.background} ${cards.border} border rounded-lg ${shadows.content} ${animations.contentLoad} w-full ${props.className ?? ''}`}
      style={{ overflow:'visible !important' }}
    >
      {/* Toast Notifications */}
      <Show when={showCopied()}>
        <Toast message="Copied" position="top-right" />
      </Show>
      <Show when={showDeleteSuccess()}>
        <Toast message="Post deleted" position="top-right" />
      </Show>

      {/* Post Header */}
      <PostHeader
        user={props.post.user}
        timestamp={props.post.createdAt ?? props.post.timestamp}
        interactionType={convertActionTypeToInteractionType(props.post.actionType ?? props.post.interactionType)}
        onUserClick={handleUserClick}
        onShareClick={(e) => {
          handleShareClick(e).catch(() => {
            // Error handled by component state
          });
        }}
        onDeleteClick={(e) => {
          handleDeleteClick(e).catch(() => {
            // Error handled by component state
          });
        }}
        canDelete={canDelete()}
        isDeleting={isDeleting()}
      />


      {/* Content wrapper */}
      <div
        class={`mx-4 mb-4 rounded-lg ${utils.pageBackground}`}
        style={{ overflow:'visible !important' }}
      >
        <Content
          item={props.post.content}
          onRead={props.onContentActions?.onRead}
          // eslint-disable-next-line solid/no-react-specific-props
          className="border-0 shadow-none"
          inPost={true} // Flag to indicate it's inside a post
        />
      </div>

      {/* Post Actions */}
      <Show when={props.onPostActions?.onShare}>
        <PostActions
          postId={props.post.id}
          onShare={props.onPostActions?.onShare}
        />
      </Show>
    </div>
  );
}
