import { createSignal, createEffect } from 'solid-js';

import { utils, cards, shadows, animations } from '../../shared/styles/tailwind-patterns';
import type { UserData } from '../../shared/types/user';

interface OwnProfileProps {
  userData: UserData & { posts?: number };
}

const OwnProfile = (props: OwnProfileProps) => {
  const [followerCount, setFollowerCount] = createSignal(0);
  const [followingCount, setFollowingCount] = createSignal(0);

  // Update counts when props change (e.g., when someone follows/unfollows this user)
  createEffect(() => {
    setFollowerCount(props.userData.followers);
    setFollowingCount(props.userData.following);
  });

  const formatJoinDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.getFullYear();
  };

  return (
    <div class={`rounded-lg mb-8 p-6 w-full ${cards.background} ${shadows.sm}`}>
      <div class="mb-4">
        <h1 class={`text-2xl font-bold mb-1 ${utils.textPrimary}`}>
          {props.userData.displayName}
        </h1>
        <div class={`mb-1 ${utils.textSecondary}`}>
          @{props.userData.handle}
        </div>
        <div class={`text-sm ${utils.textSecondary}`}>
          Member since {formatJoinDate(props.userData.joinDate)}
        </div>
      </div>
      <div class="flex gap-6 mt-4">
        <a
          href={`/profile/following?userId=${props.userData.id}`}
          class={`${animations.allTransition} hover:opacity-80`}
        >
          <span class={`text-lg font-semibold ${utils.textPrimary}`}>
            {followingCount()}
          </span>
          <span class={`ml-1 ${utils.textSecondary}`}>Following</span>
        </a>
        <a
          href={`/profile/followers?userId=${props.userData.id}`}
          class={`${animations.allTransition} hover:opacity-80`}
        >
          <span class={`text-lg font-semibold ${utils.textPrimary}`}>
            {followerCount()}
          </span>
          <span class={`ml-1 ${utils.textSecondary}`}>Followers</span>
        </a>
      </div>
    </div>
  );
};

export default OwnProfile;
