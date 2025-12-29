import { createSignal } from 'solid-js';

import { apiClient } from '../../../api/client';
import type { UserProfileResponse, UserReadingHistoryItem } from '../../../api/services/user';
import type { UserList, UserPostResponse, ProfileTab } from '../[id]';

import {
  handleProfileTabChange,
  transformProfileToUserData
} from './useUserProfileData.helpers';

// Use the actual API response type
interface ReadingHistoryData extends UserReadingHistoryItem {
  userId?: string;
}

export function useUserProfileData(userId: string | undefined) {
  const [profileData, setProfileData] = createSignal<UserProfileResponse | null>(null);
  const [posts, setPosts] = createSignal<UserPostResponse[]>([]);
  const [readingHistory, setReadingHistory] = createSignal<ReadingHistoryData[]>([]);
  const [publicLists, setPublicLists] = createSignal<UserList[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [activeTab, setActiveTab] = createSignal<ProfileTab>('posts');
  const [historyLoading, setHistoryLoading] = createSignal(false);
  const [listsLoading, setListsLoading] = createSignal(false);

  async function fetchProfileData() {
    if (!userId) {
      return;
    }

    setLoading(true);
    setError(null);

    // Fetch profile data using the new user endpoint
    const response = await apiClient.getUserProfile(userId);
    setProfileData(response);

    // Fetch user posts
    const postsResponse = await apiClient.getUserPosts(userId);
    const postsData = (postsResponse as unknown as { data: UserPostResponse[] }).data;
    setPosts(postsData);

    setLoading(false);
  }

  // Handle tab change with lazy loading
  const handleTabChange = (tab: ProfileTab) => {
    handleProfileTabChange(
      tab,
      userId,
      {
        readingHistory: readingHistory(),
        publicLists: publicLists()
      },
      {
        setActiveTab,
        setReadingHistory,
        setHistoryLoading,
        setPublicLists,
        setListsLoading
      }
    );
  };

  const userData = () => transformProfileToUserData(profileData());

  return {
    profileData,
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
  };
}
