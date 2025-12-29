import { useSearchParams, A } from '@solidjs/router';
import { createSignal, createEffect, Show, For } from 'solid-js';

import { apiClient } from '../../api/client';
import { UserSearchResult } from '../../features/search/components';
import type { API } from '../../shared/api/types';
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
function EmptyFollowersState() {
  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-8 text-center`}>
      <div class="mb-4">
        <svg class={`mx-auto h-12 w-12 ${utils.textTertiary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <h3 class={`text-lg font-medium ${utils.textPrimary} mb-2`}>
        No followers yet
      </h3>
      <p class={`${utils.textSecondary}`}>
        This user doesn't have any followers yet.
      </p>
    </div>
  );
}

// Helper function to load followers data
async function loadFollowersData(userIdString: string): Promise<{
  profileUser: API.User.ProfileResponse;
  followers: UserData[];
}> {
  const userResponse = await apiClient.getUserProfile(userIdString);
  const profileUser = userResponse;

  const response = await fetch(`/api/users/${userIdString}/followers`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const followersData = await response.json();

  return {
    // API returns createdAt as string after JSON serialization
    profileUser: profileUser as unknown as API.User.ProfileResponse,
    followers: followersData as UserData[]
  };
}

function FollowersContent() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = createSignal(true);
  const [followers, setFollowers] = createSignal<UserData[]>([]);
  const [profileUser, setProfileUser] = createSignal<API.User.ProfileResponse | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  const loadFollowers = async(userIdString: string) => {
    setLoading(true);
    setError(null);
    const { profileUser: userData, followers: followersData } =
      await loadFollowersData(userIdString);
    setProfileUser(userData);
    setFollowers(followersData);
    setLoading(false);
  };

  createEffect(() => {
    const userId = searchParams.userId;
    if (!userId) {return;}

    // Handle userId as string array
    const userIdString = Array.isArray(userId) ? userId[0] : userId;
    if (!userIdString) {return;}

    loadFollowers(userIdString).catch((error_) => {
      setError(error_ instanceof Error ? error_.message : 'Failed to load followers');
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
              Followers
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
            Error loading followers
          </h3>
          <p class={`${utils.textSecondary}`}>
            {error()}
          </p>
        </div>
      </Show>

      <Show when={!loading() && !error()}>
        <Show
          when={followers().length > 0}
          fallback={<EmptyFollowersState />}
        >
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <For each={followers()}>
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
              Showing {followers().length} followers
            </p>
          </div>
        </Show>
      </Show>
    </div>
  );
}

export default function Followers() {
  return <FollowersContent />;
}
