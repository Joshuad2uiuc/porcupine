import { useNavigate } from '@solidjs/router';
import type { JSX } from 'solid-js';
import { createMemo, createSignal, createEffect, Show } from 'solid-js';

import { apiClient } from '../../../api/client';
import { Icon } from '../../../shared/components';
import { utils, cards, shadows, animations, buttons, typography } from '../../../shared/styles/tailwind-patterns';
import type { UserData } from '../../../shared/types/user';

interface UserSearchResultProps {
  user: UserData;
  class?: string;
  onClick?: (userId: string) => void;
}

// Helper component for user profile content
function UserProfileContent(props: {
  user: UserData;
  displayValues: { joinYear: number; displayName: string };
  followerCount: () => number;
  followingCount: () => number;
  onProfileClick: () => void;
}) {
  return (
      <button
        type="button"
        class="flex-1 pt-4 px-4 pb-0 min-h-[120px] cursor-pointer text-left w-full"
        onClick={() => props.onProfileClick()}
      >
      {/* First Row - Join year on left */}
      <div class="flex justify-between items-center mb-2">
        <div class="flex items-center gap-2 text-xs">
          <span class={`font-medium ${utils.textSecondary}`}>
            Member since {props.displayValues.joinYear}
          </span>
        </div>
      </div>

      {/* Name */}
      <h3 class={`font-semibold mb-2 leading-tight text-lg ${utils.textPrimary}`}>
        {props.displayValues.displayName}
      </h3>

      {/* Handle */}
      <p class={`text-sm mb-3 ${utils.textSecondary}`}>
        @{props.user.handle}
      </p>

      {/* Stats */}
      <div class={`flex items-center gap-4 ${typography.smallText} mb-3`}>
        <a
          href={`/profile/followers?userId=${props.user.id}`}
          class={`${utils.textSecondary} ${animations.colorTransition} ` +
            `hover:${utils.textPrimary}`}
          onClick={(e) => e.stopPropagation()}
        >
          {props.followerCount()} followers
        </a>
        <span class={utils.textTertiary}>•</span>
        <a
          href={`/profile/following?userId=${props.user.id}`}
          class={`${utils.textSecondary} ${animations.colorTransition} ` +
            `hover:${utils.textPrimary}`}
          onClick={(e) => e.stopPropagation()}
        >
          {props.followingCount()} following
        </a>
      </div>
    </button>
  );
}

// Helper component for follow button
function FollowButton(props: {
  isFollowing: () => boolean;
  isLoading: () => boolean;
  onFollowClick: () => void;
}) {
  return (
    <div class="absolute bottom-2 right-2 flex items-center gap-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          props.onFollowClick();
        }}
        disabled={props.isLoading()}
        class={`${buttons.ghost} ${animations.allTransition} hover:scale-110 ` +
          `p-1 w-6 h-6 rounded ${props.isLoading() ? 'cursor-wait' : ''}`}
        title={props.isFollowing() ? 'Unfollow user' : 'Follow user'}
        aria-label={props.isFollowing() ? 'Unfollow user' : 'Follow user'}
      >
        <Show when={props.isLoading()} fallback={
          <Icon name={props.isFollowing() ? 'user-circle-minus' : 'user-circle-plus'} />
        }>
          <div class="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
        </Show>
      </button>
    </div>
  );
}

export function UserSearchResult(props: UserSearchResultProps): JSX.Element {
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = createSignal(false);
  const [isLoading, setIsLoading] = createSignal(false);
  const [followerCount, setFollowerCount] = createSignal(0);
  const [followingCount, setFollowingCount] = createSignal(0);

  // Update follow state when props change
  createEffect(() => {
    setIsFollowing(props.user.isFollowing ?? false);
    setFollowerCount(props.user.followers);
    setFollowingCount(props.user.following);
  });

  const displayValues = createMemo(() => ({
    joinYear: new Date(props.user.joinDate).getFullYear(),
    displayName: props.user.displayName || props.user.handle,
  }));

  const handleProfileClick = () => {
    if (props.onClick) {
      props.onClick(props.user.id);
    } else {
      // Navigate to user profile using SolidJS router
      navigate(`/profile/${props.user.id}`);
    }
  };

  const handleFollowClick = async() => {
    setIsLoading(true);
    if (isFollowing()) {
      const result = await apiClient.unfollowUser(props.user.id);
      setIsFollowing(false);
      setFollowerCount(result.followerCount);
    } else {
      const result = await apiClient.followUser(props.user.id);
      setIsFollowing(true);
      setFollowerCount(result.followerCount);
    }
    setIsLoading(false);
  };

  return (
    <div
      class={`${cards.background} ${cards.border} border rounded-lg ${shadows.sm} ` +
        `hover:${shadows.md} ${animations.allTransition} overflow-hidden ` +
        `${props.class ?? ''} flex flex-col w-full relative`}
    >
      <div class="flex flex-row relative">
        <UserProfileContent
          user={props.user}
          displayValues={displayValues()}
          followerCount={followerCount}
          followingCount={followingCount}
          onProfileClick={handleProfileClick}
        />
      </div>

      <FollowButton
        isFollowing={isFollowing}
        isLoading={isLoading}
        onFollowClick={() => {
          handleFollowClick().catch(() => {});
        }}
      />
    </div>
  );
}
