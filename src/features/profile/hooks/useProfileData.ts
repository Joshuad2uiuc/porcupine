import { createSignal } from 'solid-js';

import type { PostWithRelations } from '../../../lib/services/postService';
import type { ReadingList } from '../../../shared/types';
import type { ReadingHistoryData } from '../../content/ReadingHistoryPost';

import {
  fetchProfile,
  fetchUserPosts,
  fetchHistory,
  fetchLists,
  fetchQueueWithItems,
  fetchCurrentlyReadingContent
} from './profileDataFetchers';
import type { QueueWithItems } from './profileDataFetchers';

interface ProfileData {
  id: string;
  handle?: string;
  displayName?: string;
  name?: string;
  joinDate?: string;
  createdAt?: string;
  following?: number;
  followers?: number;
  posts?: number;
  role?: string;
}

interface CurrentlyReadingItem {
  content: {
    id: string;
    title: string;
    author?: { name: string };
    type: string;
    description?: string;
    url?: string;
    coverImage?: string;
  };
  status: string;
  updatedAt: string;
  createdAt: string;
}

export function useProfileData() {
  const [profileData, setProfileData] = createSignal<{ profile: ProfileData; activity: unknown[] } | null>(null);
  const [posts, setPosts] = createSignal<PostWithRelations[]>([]);
  const [readingHistory, setReadingHistory] = createSignal<ReadingHistoryData[]>([]);
  const [ownLists, setOwnLists] = createSignal<ReadingList[]>([]);
  // Single queue per user with items included
  const [ownQueue, setOwnQueue] = createSignal<QueueWithItems | null>(null);
  const [currentlyReading, setCurrentlyReading] = createSignal<CurrentlyReadingItem[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [postsLoading, setPostsLoading] = createSignal(true);
  const [historyLoading, setHistoryLoading] = createSignal(false);
  const [listsLoading, setListsLoading] = createSignal(false);
  const [queuesLoading, setQueuesLoading] = createSignal(false);
  const [currentlyReadingLoading, setCurrentlyReadingLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  async function fetchProfileData() {
    setLoading(true);
    setError(null);
    const result = await fetchProfile().then(
      (data) => ({ success: true as const, data }),
      (error_) => ({ success: false as const, error: error_ instanceof Error ? error_.message : 'Failed to load profile' })
    );

    if (result.success) {
      setProfileData(result.data);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }

  async function fetchPosts() {
    setPostsLoading(true);
    const result = await fetchUserPosts().then(
      (data) => ({ success: true as const, data }),
      () => ({ success: false as const })
    );

    if (result.success) {
      setPosts(result.data);
    } else {
      setPosts([]);
    }
    setPostsLoading(false);
  }

  async function fetchReadingHistory() {
    setHistoryLoading(true);
    const data = await fetchHistory();
    setReadingHistory(data);
    setHistoryLoading(false);
  }

  async function fetchOwnLists() {
    setListsLoading(true);
    const data = await fetchLists();
    setOwnLists(data);
    setListsLoading(false);
  }

  async function fetchOwnQueue() {
    setQueuesLoading(true);
    const queue = await fetchQueueWithItems();
    setOwnQueue(queue);
    setQueuesLoading(false);
  }

  async function fetchCurrentlyReading() {
    setCurrentlyReadingLoading(true);
    const data = await fetchCurrentlyReadingContent();
    setCurrentlyReading(data as CurrentlyReadingItem[]);
    setCurrentlyReadingLoading(false);
  }

  return {
    // State
    profileData,
    posts,
    setPosts,
    readingHistory,
    ownLists,
    ownQueue,
    currentlyReading,
    loading,
    postsLoading,
    historyLoading,
    listsLoading,
    queuesLoading,
    currentlyReadingLoading,
    error,
    // Actions
    fetchProfileData,
    fetchPosts,
    fetchReadingHistory,
    fetchOwnLists,
    fetchOwnQueue,
    fetchCurrentlyReading
  };
}
