import { createSignal, onMount, Show, lazy } from 'solid-js';

import { apiClient } from '../../api/client';

// Lazy load heavy profile components for better code splitting
const UserProfile = lazy(() => import('../../features/profile').then(m => ({ default: m.UserProfile })));
const ProfileLoadingState = lazy(() => import('../../features/profile/components').then(m => ({ default: m.ProfileLoadingState })));
const ProfileErrorState = lazy(() => import('../../features/profile/components').then(m => ({ default: m.ProfileErrorState })));
const ProfileTabNavigation = lazy(() => import('../../features/profile/components').then(m => ({ default: m.ProfileTabNavigation })));
const UserProfilePostsTab = lazy(() => import('./components/UserProfilePostsTab'));
const UserProfileReadingHistoryTab = lazy(() => import('./components/UserProfileReadingHistoryTab'));
const UserProfileListsTab = lazy(() => import('./components/UserProfileListsTab'));
const UserProfileQueuesTab = lazy(() => import('./components/UserProfileQueuesTab'));
const UserProfileCurrentlyReadingTab = lazy(() => import('./components/UserProfileCurrentlyReadingTab'));

import { useUserProfileData } from './components/useUserProfileData';

/**
 * Profile content that uses the unified useUserProfileData hook.
 * This component is shared between own profile (/profile) and viewing another user (/profile/[id])
 */
function ProfileContentWithUserId(props: { userId: string; isOwnProfile: boolean }) {
  // userId is passed as a prop and won't change for the lifetime of this component
  // (component is re-created when userId changes via Show's function children pattern)
  const userId = props.userId; // eslint-disable-line solid/reactivity

  const {
    posts,
    setPosts,
    readingHistory,
    publicLists,
    loading,
    error,
    activeTab,
    historyLoading,
    listsLoading,
    fetchProfileData,
    handleTabChange,
    setError,
    setLoading,
    userData
  } = useUserProfileData(userId);

  onMount(() => {
    fetchProfileData().catch(() => {
      setError('Failed to load profile data');
      setLoading(false);
    });
  });

  return (
    <>
      {/* Loading state */}
      <Show when={loading()}>
        <ProfileLoadingState />
      </Show>

      {/* Error state */}
      <Show when={error()}>
        {(errorMessage) => (
          <ProfileErrorState
            error={errorMessage()}
            onRetry={() => {
              fetchProfileData().catch(() => {
                // Error handled by component state
              });
            }}
          />
        )}
      </Show>

      {/* Profile content */}
      <Show when={!loading() && !error() && userData()}>
        {(user) => (
          <>
            {/* User Profile */}
            <UserProfile userData={user()} />

            {/* Tab Navigation */}
            <ProfileTabNavigation
              activeTab={activeTab()}
              onTabChange={handleTabChange}
              isOwnProfile={props.isOwnProfile}
            />

            {/* Posts Tab */}
            <Show when={activeTab() === 'posts'}>
              <UserProfilePostsTab
                posts={posts()}
                loading={false}
                onPostDeleted={(postId) => {
                  setPosts(posts().filter(p => p.id !== postId));
                }}
              />
            </Show>

            {/* Reading History Tab */}
            <Show when={activeTab() === 'history'}>
              <UserProfileReadingHistoryTab
                readingHistory={readingHistory()}
                loading={historyLoading()}
                userId={props.userId}
              />
            </Show>

            {/* Lists Tab */}
            <Show when={activeTab() === 'lists'}>
              <UserProfileListsTab
                lists={publicLists()}
                loading={listsLoading()}
              />
            </Show>

            {/* Queues Tab */}
            <Show when={activeTab() === 'queues'}>
              <UserProfileQueuesTab userId={props.userId} />
            </Show>

            {/* Currently Reading Tab */}
            <Show when={activeTab() === 'reading'}>
              <UserProfileCurrentlyReadingTab userId={props.userId} />
            </Show>
          </>
        )}
      </Show>
    </>
  );
}

/**
 * Own profile page - uses the same data loading as viewing another user's profile.
 * The only difference is that we fetch the current user's ID first,
 * then use the same useUserProfileData hook.
 */
function OwnProfileContent() {
  const [currentUserId, setCurrentUserId] = createSignal<string | null>(null);
  const [initLoading, setInitLoading] = createSignal(true);
  const [initError, setInitError] = createSignal<string | null>(null);

  // Fetch current user ID on mount
  onMount(() => {
    apiClient.getCurrentUser().then(
      (user) => {
        setCurrentUserId(user.id);
        setInitLoading(false);
      },
      (error) => {
        setInitError(error instanceof Error ? error.message : 'Failed to get current user');
        setInitLoading(false);
      }
    );
  });

  return (
    <>
      <Show when={initLoading()}>
        <ProfileLoadingState />
      </Show>

      <Show when={initError()}>
        {(errorMessage) => (
          <ProfileErrorState
            error={errorMessage()}
            onRetry={() => window.location.reload()}
          />
        )}
      </Show>

      <Show when={!initLoading() && !initError() && currentUserId()}>
        {(userId) => <ProfileContentWithUserId userId={userId()} isOwnProfile={true} />}
      </Show>
    </>
  );
}

// Export the protected profile page
export default function OwnProfileRoute() {
  return <OwnProfileContent />;
}

// Export the shared component for use in [id].tsx
export { ProfileContentWithUserId };
