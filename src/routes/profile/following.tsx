import { useSearchParams, A } from '@solidjs/router';
import { createSignal, createEffect, Show, For } from 'solid-js';

import { apiClient } from '../../api/client';
import { UserSearchResult } from '../../features/search/components';
import { utils, cards, shadows, animations } from '../../shared/styles/tailwind-patterns';
import type { UserData } from '../../shared/types/user';

// Helper component for loading skeleton
function LoadingSkeleton() {
  return (
    <div class="space-y-4">
      <For each={Array.from({ length: 6 })}>
        {() => (
          <div class={`${cards.background} rounded-lg ${shadows.sm} p-4 animate-pulse`}>
            <div class="flex items-center space-x-4">
              <div class={`rounded-full ${utils.surfaceBackground} h-12 w-12`} />
              <div class="flex-1">
                <div class={`h-4 ${utils.surfaceBackground} rounded w-1/4 mb-2`} />
                <div class={`h-3 ${utils.surfaceBackground} rounded w-1/3`} />
              </div>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}

// Helper component for empty state
function EmptyFollowingState() {
  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-8 text-center`}>
      <div class="mb-4">
        <svg class={`mx-auto h-12 w-12 ${utils.textTertiary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <h3 class={`text-lg font-medium ${utils.textPrimary} mb-2`}>
        Not following anyone yet
      </h3>
      <p class={`${utils.textSecondary}`}>
        This user isn't following anyone yet.
      </p>
    </div>
  );
}

// Helper function to load following data
async function loadFollowingData(userIdString: string): Promise<{
  profileUser: UserData;
  following: UserData[];
}> {
  const userResponse = await apiClient.getUserProfile(userIdString);
  const user = userResponse as unknown as {
    id: string;
    handle: string;
    name: string;
    createdAt?: Date | string;
    followingCount: number;
    followersCount: number;
    avatar?: string;
    isFollowing?: boolean;
  };
  const userData: UserData = {
    id: user.id,
    handle: user.handle,
    displayName: user.name || user.handle,
    joinDate: typeof user.createdAt === 'string' ?
      user.createdAt :
      user.createdAt?.toISOString() ?? new Date().toISOString(),
    following: user.followingCount,
    followers: user.followersCount,
    avatar: user.avatar,
    isFollowing: user.isFollowing
  };

  const followingResponse = await fetch(`/api/users/${userIdString}/following`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const followingData = await followingResponse.json();

  return {
    profileUser: userData,
    following: followingData as UserData[]
  };
}

function FollowingContent() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = createSignal(true);
  const [following, setFollowing] = createSignal<UserData[]>([]);
  const [profileUser, setProfileUser] = createSignal<UserData | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  createEffect(() => {
    const userId = searchParams.userId;
    if (!userId) {return;}

    // Handle userId as string array
    const userIdString = Array.isArray(userId) ? userId[0] : userId;
    if (!userIdString) {return;}

    const loadData = async() => {
      setLoading(true);
      setError(null);
      const { profileUser: userData, following: followingData } =
        await loadFollowingData(userIdString);
      setProfileUser(userData);
      setFollowing(followingData);
      setLoading(false);
    };

    loadData().catch((error_) => {
      setError(error_ instanceof Error ? error_.message : 'Failed to load following');
      setLoading(false);
    });
  });

  return (
    <div class="container mx-auto px-4 py-6 max-w-4xl">
      <div class="mb-6">
        <div class="flex items-center gap-4 mb-4">
          <A
            href={`/profile/${searchParams.userId}`}
            class={`${animations.allTransition} hover:scale-110 p-2 rounded ${utils.textSecondary} hover:${utils.textPrimary}`}
            title="Back to profile"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </A>
          <div>
            <h1 class={`text-2xl font-bold ${utils.textPrimary}`}>
              Following
            </h1>
            <Show when={profileUser()}>
              <p class={`text-sm ${utils.textSecondary}`}>
                @{profileUser()?.handle}
              </p>
            </Show>
          </div>
        </div>
      </div>

      <Show when={loading()}>
        <LoadingSkeleton />
      </Show>

      <Show when={error()}>
        <div class={`${cards.background} rounded-lg ${shadows.sm} p-8 text-center`}>
          <div class="mb-4">
            <svg class={'mx-auto h-12 w-12 text-semantic-error-500'} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class={`text-lg font-medium ${utils.textPrimary} mb-2`}>
            Error loading following
          </h3>
          <p class={`${utils.textSecondary}`}>
            {error()}
          </p>
        </div>
      </Show>

      <Show when={!loading() && !error()}>
        <Show
          when={following().length > 0}
          fallback={<EmptyFollowingState />}
        >
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <For each={following()}>
              {(user) => (
                <UserSearchResult
                  user={user}
                  class="h-auto"
                />
              )}
            </For>
          </div>

          <div class="mt-6 text-center">
            <p class={`text-sm ${utils.textSecondary}`}>
              Showing {following().length} following
            </p>
          </div>
        </Show>
      </Show>
    </div>
  );
}

export default function Following() {
  return <FollowingContent />;
}
