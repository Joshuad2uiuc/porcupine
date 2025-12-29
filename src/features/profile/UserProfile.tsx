import { createSignal, createEffect, Show, untrack } from 'solid-js';

import { apiClient } from '../../api/client';
import { Icon, Toast } from '../../shared/components';
import { TOAST_DURATION_SHORT, ICON_SIZE_SMALL } from '../../shared/constants/ui';
import { utils, cards, shadows, animations } from '../../shared/styles/tailwind-patterns';
import type { UserData } from '../../shared/types/user';
import { handleApiCall } from '../../shared/utils/errorHandling';
import { getLibraryTextLower } from '../../shared/utils/userTypeText';

interface UserProfileProps {
  userData: UserData & {
    isOwnProfile?: boolean;
    posts?: number;
  };
}

interface ProfileHeaderProps {
  displayName: string;
  handle: string;
}

const ProfileHeader = (props: ProfileHeaderProps) => (
  <div class="mb-4">
    <div class="flex-1">
      <h1 class={`text-2xl font-bold mb-1 ${utils.textPrimary}`}>
        {props.displayName}
      </h1>
      <div class={`mb-1 ${utils.textSecondary}`}>
        @{props.handle}
      </div>
    </div>
  </div>
);

interface ProfileStatsProps {
  userId: string;
  followingCount: number;
  followerCount: number;
}

const ProfileStats = (props: ProfileStatsProps) => (
  <div class="flex gap-6">
    <a
      href={`/profile/following?userId=${props.userId}`}
      class={`${animations.allTransition} hover:opacity-80`}
    >
      <span class={`text-lg font-semibold ${utils.textPrimary}`}>
        {props.followingCount}
      </span>
      <span class={`ml-1 ${utils.textSecondary}`}>Following</span>
    </a>
    <a
      href={`/profile/followers?userId=${props.userId}`}
      class={`${animations.allTransition} hover:opacity-80`}
    >
      <span class={`text-lg font-semibold ${utils.textPrimary}`}>
        {props.followerCount}
      </span>
      <span class={`ml-1 ${utils.textSecondary}`}>Followers</span>
    </a>
  </div>
);

interface ProfileActionsProps {
  userId: string;
  isOwnProfile?: boolean;
  isFollowing: () => boolean;
  isLoading: () => boolean;
  onFollowClick: () => void;
}

const ProfileActions = (props: ProfileActionsProps) => (
  <div class="flex items-center gap-3">
    <a
      href={`/user-library/${props.userId}`}
      class={`${animations.allTransition} hover:scale-110 p-2 w-8 h-8 rounded ${utils.textSecondary} hover:${utils.textPrimary}`}
      title={`View ${getLibraryTextLower()}`}
    >
      <Icon name="books" size={ICON_SIZE_SMALL} />
    </a>

    <Show when={!props.isOwnProfile}>
      <button
        onClick={() => props.onFollowClick()}
        disabled={props.isLoading()}
        class={`${animations.allTransition} hover:scale-110 p-2 w-8 h-8 rounded ${utils.textSecondary} hover:${utils.textPrimary} ${
          props.isLoading() ? 'cursor-wait' : ''
        }`}
        title={props.isFollowing() ? 'Unfollow user' : 'Follow user'}
        aria-label={props.isFollowing() ? 'Unfollow user' : 'Follow user'}
      >
        <Show when={props.isLoading()} fallback={
          <Icon name={props.isFollowing() ? 'user-circle-minus' : 'user-circle-plus'} size={ICON_SIZE_SMALL} />
        }>
          <div class="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full" />
        </Show>
      </button>
    </Show>
  </div>
);

const UserProfile = (props: UserProfileProps) => {
  const [isFollowing, setIsFollowing] = createSignal(untrack(() => props.userData.isFollowing ?? false));
  const [isLoading, setIsLoading] = createSignal(false);
  const [followerCount, setFollowerCount] = createSignal(untrack(() => props.userData.followers));
  const [followingCount, setFollowingCount] = createSignal(untrack(() => props.userData.following));
  const [errorMessage, setErrorMessage] = createSignal<string | null>(null);
  const [successMessage, setSuccessMessage] = createSignal<string | null>(null);

  createEffect(() => {
    setIsFollowing(props.userData.isFollowing ?? false);
    setFollowerCount(props.userData.followers);
    setFollowingCount(props.userData.following);
  });

  const handleFollowClick = () => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const wasFollowing = isFollowing();
    const userId = props.userData.id;

    const performAction = async() => {
      const result = await handleApiCall(
        wasFollowing ?
          () => apiClient.unfollowUser(userId) :
          () => apiClient.followUser(userId),
        'UserProfile.handleFollowClick'
      );

      setIsFollowing(!wasFollowing);
      setFollowerCount(result.followerCount);
      setSuccessMessage(wasFollowing ? 'Unfollowed successfully' : 'Following successfully');

      setTimeout(() => setSuccessMessage(null), TOAST_DURATION_SHORT);

      setIsLoading(false);
    };

    performAction().catch(() => {
      setIsLoading(false);
    });
  };

  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} mb-8 p-6 w-full`}>
      <Show when={successMessage()}>
        {(message) => <Toast message={message()} position="top-right" type="success" />}
      </Show>
      <Show when={errorMessage()}>
        {(message) => <Toast message={message()} position="top-right" type="error" />}
      </Show>

      <ProfileHeader
        displayName={props.userData.displayName}
        handle={props.userData.handle}
      />

      <div class="flex justify-between items-center mt-4">
        <ProfileStats
          userId={props.userData.id}
          followingCount={followingCount()}
          followerCount={followerCount()}
        />

        <ProfileActions
          userId={props.userData.id}
          isOwnProfile={props.userData.isOwnProfile}
          isFollowing={isFollowing}
          isLoading={isLoading}
          onFollowClick={handleFollowClick}
        />
      </div>
    </div>
  );
};

export default UserProfile;
