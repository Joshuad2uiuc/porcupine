import type { Component } from 'solid-js';

import { utils, cards, typography } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

interface CollectionEmptyStateProps {
  collectionType: 'queue' | 'list';
}

const CollectionEmptyState: Component<CollectionEmptyStateProps> = (props) => {
  const getEmptyIcon = () => {
    return props.collectionType === 'list' ? 'books' : 'bookmark';
  };

  const getEmptyMessage = () => {
    return props.collectionType === 'list' ? 'This list is empty' : 'This queue is empty';
  };

  return (
    <div class="text-center py-16">
      <div class={`rounded-full h-16 w-16 mx-auto flex items-center justify-center mb-4 ${cards.background}`}>
        <Icon name={getEmptyIcon()} size={24} class={utils.textTertiary} />
      </div>
      <h3 class={`${typography.headingLg} mb-2 ${utils.textPrimary}`}>
        {getEmptyMessage()}
      </h3>
      <p class={`${typography.smallText} ${utils.textSecondary}`}>
        Add some content to get started
      </p>
    </div>
  );
};

export default CollectionEmptyState;
