import { useParams } from '@solidjs/router';
import { createSignal, onMount, Show, lazy } from 'solid-js';

import { apiClient } from '../../api/client';

// Lazy load for loading/error states
const ProfileLoadingState = lazy(() => import('../../features/profile/components').then(m => ({ default: m.ProfileLoadingState })));
const ProfileErrorState = lazy(() => import('../../features/profile/components').then(m => ({ default: m.ProfileErrorState })));

// Import the shared profile content component
import { ProfileContentWithUserId } from './index';

export type ProfileTab = 'posts' | 'history' | 'lists' | 'queues' | 'reading';

// API response type for user posts
export interface UserPostResponse {
  id: string;
  userId: string;
  contentId: string;
  actionType: string;
  note?: string;
  createdAt: string;
  content: {
    id: string;
    title: string;
    author?: { name: string; id?: string };
    domain?: { name: string };
    type: string;
    description?: string;
    url?: string;
    coverImage?: string;
    readingTime?: number;
    pages?: number;
    publishedDate?: string;
    firstCatalogedBy?: string;
  };
  user: {
    id: string;
    name: string;
    handle: string;
    avatar?: string;
  };
}

export interface UserList {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  itemCount?: number;
}

export interface UserQueueItem {
  id: string;
  contentId: string;
  title?: string;
  author?: string | { id?: string; name: string };
  type?: string;
  description?: string;
  coverImage?: string;
  url?: string;
  domain?: string;
  content?: {
    id: string;
    title: string;
    author?: { name: string };
    type?: string;
    description?: string;
    coverImage?: string;
    url?: string;
    domain?: string;
  };
}

export interface UserQueue {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  itemCount: number;
  createdAt: string;
  items?: UserQueueItem[];
  _count?: { items: number };
}

/**
 * User profile page (/profile/[id])
 * Uses the same ProfileContentWithUserId component as the own profile page,
 * but determines isOwnProfile by comparing with current user.
 */
function UserProfileContent() {
  const params = useParams();
  const [isOwnProfile, setIsOwnProfile] = createSignal(false);
  const [checkingOwnership, setCheckingOwnership] = createSignal(true);

  // Check if viewing own profile
  onMount(() => {
    if (!params.id) {
      setCheckingOwnership(false);
      return;
    }

    apiClient.getCurrentUser().then(
      (user) => {
        setIsOwnProfile(user.id === params.id);
        setCheckingOwnership(false);
      },
      () => {
        setCheckingOwnership(false);
      }
    );
  });

  return (
    <>
      <Show when={checkingOwnership()}>
        <ProfileLoadingState />
      </Show>

      <Show when={!checkingOwnership() && !params.id}>
        <ProfileErrorState
          error="User ID is required"
          onRetry={() => window.location.reload()}
        />
      </Show>

      <Show when={!checkingOwnership() && params.id}>
        {(userId) => <ProfileContentWithUserId userId={userId()} isOwnProfile={isOwnProfile()} />}
      </Show>
    </>
  );
}

// Export the protected user profile page
export default function UserProfileRoute() {
  return <UserProfileContent />;
}
