import { Show } from 'solid-js';
import type { Component, Accessor } from 'solid-js';

import { OwnProfile } from '../';
import type { PostWithRelations } from '../../../lib/services/postService';
import type { ReadingList } from '../../../shared/types';
import type { ReadingHistoryData } from '../../content/ReadingHistoryPost';
import type { QueueWithItems } from '../hooks/profileDataFetchers';

import ProfileCurrentlyReadingTab from './ProfileCurrentlyReadingTab';
import ProfileListsTab from './ProfileListsTab';
import ProfilePostsTab from './ProfilePostsTab';
import ProfileQueuesTab from './ProfileQueuesTab';
import ProfileReadingHistoryTab from './ProfileReadingHistoryTab';
import ProfileTabNavigation, { type ProfileTab } from './ProfileTabNavigation';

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

interface UserData {
  id: string;
  handle: string;
  displayName: string;
  joinDate: string;
  following: number;
  followers: number;
  posts: number;
  role?: string;
}

interface ProfileContentProps {
  userData: UserData;
  activeTab: Accessor<ProfileTab>;
  onTabChange: (tab: ProfileTab) => void;
  posts: Accessor<PostWithRelations[]>;
  postsLoading: Accessor<boolean>;
  onPostDeleted: (postId: string) => void;
  readingHistory: Accessor<ReadingHistoryData[]>;
  historyLoading: Accessor<boolean>;
  onHistoryRefresh: () => void;
  ownLists: Accessor<ReadingList[]>;
  listsLoading: Accessor<boolean>;
  ownQueue: Accessor<QueueWithItems | null>;
  queuesLoading: Accessor<boolean>;
  onQueueRefresh: () => void;
  currentlyReading: Accessor<CurrentlyReadingItem[]>;
  currentlyReadingLoading: Accessor<boolean>;
  onCurrentlyReadingRefresh: () => void;
}

const ProfileContent: Component<ProfileContentProps> = (props) => {
  return (
    <>
      {/* User Profile */}
      <OwnProfile userData={props.userData} />

      {/* Tab Navigation */}
      <ProfileTabNavigation
        activeTab={props.activeTab()}
        onTabChange={props.onTabChange}
      />

      {/* Posts Tab Content */}
      <Show when={props.activeTab() === 'posts'}>
        <ProfilePostsTab
          posts={props.posts()}
          loading={props.postsLoading()}
          onPostDeleted={props.onPostDeleted}
        />
      </Show>

      {/* Reading History Tab Content */}
      <Show when={props.activeTab() === 'history'}>
        <ProfileReadingHistoryTab
          readingHistory={props.readingHistory()}
          loading={props.historyLoading()}
          onRefresh={props.onHistoryRefresh}
        />
      </Show>

      {/* Lists Tab Content */}
      <Show when={props.activeTab() === 'lists'}>
        <ProfileListsTab
          lists={props.ownLists()}
          loading={props.listsLoading()}
        />
      </Show>

      {/* Queues Tab Content */}
      <Show when={props.activeTab() === 'queues'}>
        <ProfileQueuesTab
          queue={props.ownQueue()}
          loading={props.queuesLoading()}
          onQueueRefresh={props.onQueueRefresh}
        />
      </Show>

      {/* Currently Reading Tab Content */}
      <Show when={props.activeTab() === 'reading'}>
        <ProfileCurrentlyReadingTab
          currentlyReading={props.currentlyReading()}
          loading={props.currentlyReadingLoading()}
          onRefresh={props.onCurrentlyReadingRefresh}
        />
      </Show>
    </>
  );
};

export default ProfileContent;
