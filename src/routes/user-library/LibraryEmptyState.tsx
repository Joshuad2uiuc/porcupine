import type { Component } from 'solid-js';

import { Icon } from '../../shared/components';
import { utils, cards, shadows } from '../../shared/styles/tailwind-patterns';
import { getLibraryTextLower } from '../../shared/utils/userTypeText';

interface LibraryEmptyStateProps {
  displayName: string;
  isOwnProfile: boolean;
}

const LibraryEmptyState: Component<LibraryEmptyStateProps> = (props) => {
  return (
    <div class="text-center py-16">
      <div class={`rounded-full h-20 w-20 mx-auto flex items-center justify-center mb-6 ${cards.background} ${shadows.sm}`}>
        <Icon name="books" size={32} class={`${utils.textQuaternary}`} />
      </div>
      <h3 class={`text-xl font-semibold mb-2 ${utils.textSecondary}`}>
        {props.isOwnProfile ? `Your ${getLibraryTextLower()} is empty` : `No ${getLibraryTextLower()} items yet`}
      </h3>
      <p class={`text-sm max-w-md mx-auto ${utils.textTertiary}`}>
        {props.isOwnProfile ?
          `Start building your reading collection by adding books and articles to your ${getLibraryTextLower()}.` :
          `${props.displayName} hasn't added any content to their ${getLibraryTextLower()} yet.`
        }
      </p>
    </div>
  );
};

export default LibraryEmptyState;
