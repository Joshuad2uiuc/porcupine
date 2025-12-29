import type { Setter } from 'solid-js';

import { apiClient } from '../../../api/client';
import type { UserProfileResponse, UserReadingHistoryItem } from '../../../api/services/user';
import { DEFAULT_PAGE_SIZE } from '../../../shared/constants/validation';
import type { ReadingStatus } from '../../../shared/types';
import type { UserList, ProfileTab } from '../[id]';

// Use the actual API response type
interface ReadingHistoryData extends UserReadingHistoryItem {
  userId?: string;
}

/**
 * Fetch reading history for a user
 */
export async function fetchUserReadingHistory(
  userId: string,
  setReadingHistory: Setter<ReadingHistoryData[]>,
  setHistoryLoading: Setter<boolean>
): Promise<void> {
  setHistoryLoading(true);
  const response = await apiClient.getUserReadingHistory(userId, {
    limit: DEFAULT_PAGE_SIZE,
    offset: 0
  });
  setReadingHistory(response.readingHistory.map(item => ({
    ...item,
    status: item.status as ReadingStatus
  })) as ReadingHistoryData[]);
  setHistoryLoading(false);
}

/**
 * Fetch public lists for a user
 */
export async function fetchUserPublicLists(
  userId: string,
  setPublicLists: Setter<UserList[]>,
  setListsLoading: Setter<boolean>
): Promise<void> {
  setListsLoading(true);
  const response = await apiClient.getUserLists(userId);
  setPublicLists(response as UserList[]);
  setListsLoading(false);
}

/**
 * Handle tab change and lazy load data
 * Note: Queues and Currently Reading tabs now use their own hooks (useUserQueue, useUserCurrentlyReading)
 */
export function handleProfileTabChange(
  tab: ProfileTab,
  userId: string | undefined,
  currentData: {
    readingHistory: ReadingHistoryData[];
    publicLists: UserList[];
  },
  setters: {
    setActiveTab: Setter<ProfileTab>;
    setReadingHistory: Setter<ReadingHistoryData[]>;
    setHistoryLoading: Setter<boolean>;
    setPublicLists: Setter<UserList[]>;
    setListsLoading: Setter<boolean>;
  }
): void {
  setters.setActiveTab(tab);

  if (!userId) {
    return;
  }

  if (tab === 'history' && currentData.readingHistory.length === 0) {
    fetchUserReadingHistory(userId, setters.setReadingHistory, setters.setHistoryLoading).catch(() => {
      // Error handled by component state
    });
  } else if (tab === 'lists' && currentData.publicLists.length === 0) {
    fetchUserPublicLists(userId, setters.setPublicLists, setters.setListsLoading).catch(() => {
      // Error handled by component state
    });
  }
  // Note: 'queues' and 'reading' tabs use their own hooks for data fetching
}

/**
 * Transform profile data into user data format
 */
export function transformProfileToUserData(profile: UserProfileResponse | null) {
  if (!profile) {return null;}
  return {
    id: profile.id,
    handle: profile.handle,
    displayName: profile.name,
    joinDate: 'Recently', // createdAt not available in this response
    following: profile.followingCount ?? 0,
    followers: profile.followersCount ?? 0,
    posts: profile.postsCount ?? 0,
    isFollowing: profile.isFollowing,
    isOwnProfile: profile.isOwnProfile ?? false,
    role: profile.role
  };
}
