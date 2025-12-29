import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, animations } from '../../../shared/styles/tailwind-patterns';

export type ProfileTab = 'posts' | 'history' | 'lists' | 'queues' | 'reading';

interface ProfileTabNavigationProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  isOwnProfile?: boolean;
}

const ProfileTabNavigation: Component<ProfileTabNavigationProps> = (props) => {
  const tabButtonClass = (tab: ProfileTab) =>
    `py-2 px-1 border-b-2 font-medium text-sm ${animations.colorTransition} ${
      props.activeTab === tab ?
        `border-primary-500 ${utils.textPrimary}` :
        `border-transparent ${utils.textSecondary} ${utils.hoverBackground}`
    }`;

  return (
    <div class={`mb-6 border-b ${utils.border}`}>
      <nav class="-mb-px flex space-x-8">
        <button
          onClick={() => props.onTabChange('posts')}
          class={tabButtonClass('posts')}
        >
          <div class="flex items-center gap-2">
            <Icon name="pencil" size={16} />
            Posts
          </div>
        </button>

        <button
          onClick={() => props.onTabChange('reading')}
          class={tabButtonClass('reading')}
        >
          <div class="flex items-center gap-2">
            <Icon name="book-open" size={16} />
            Currently Reading
          </div>
        </button>

        <button
          onClick={() => props.onTabChange('history')}
          class={tabButtonClass('history')}
        >
          <div class="flex items-center gap-2">
            <Icon name="clock" size={16} />
            Reading History
          </div>
        </button>

        <button
          onClick={() => props.onTabChange('queues')}
          class={tabButtonClass('queues')}
        >
          <div class="flex items-center gap-2">
            <Icon name="queue" size={16} />
            Reading Queue
          </div>
        </button>

        <button
          onClick={() => props.onTabChange('lists')}
          class={tabButtonClass('lists')}
        >
          <div class="flex items-center gap-2">
            <Icon name="list" size={16} />
            Lists
          </div>
        </button>
      </nav>
    </div>
  );
};

export default ProfileTabNavigation;
