import type { Component } from 'solid-js';

import { Icon } from '../../shared/components';
import { utils } from '../../shared/styles/tailwind-patterns';
import { getLibraryText } from '../../shared/utils/userTypeText';

interface LibraryHeaderProps {
  userId: string;
  displayName: string;
  handle: string;
  isOwnProfile: boolean;
}

const LibraryHeader: Component<LibraryHeaderProps> = (props) => {
  return (
    <div class="mb-8">
      <div class="flex items-center gap-4 mb-4">
        <a
          href={`/profile/${props.userId}`}
          class={`hover:${utils.textPrimary} ${utils.textSecondary}`}
        >
          <Icon name="arrow-left" size={20} />
        </a>
        <div>
          <h1 class={`text-3xl font-bold ${utils.textPrimary}`}>
            {props.isOwnProfile ? 'My Library' : `${props.displayName}'s ${getLibraryText()}`}
          </h1>
          <p class={`${utils.textSecondary}`}>
            @{props.handle}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LibraryHeader;
