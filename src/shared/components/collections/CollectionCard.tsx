import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { utils, cards } from '../../styles/tailwind-patterns';

import type { CollectionItem } from './CollectionIndex';

interface CollectionCardProps {
  collection: CollectionItem;
  onCardClick: (collection: CollectionItem) => void;
  formatStats: (collection: CollectionItem) => string;
}

const CollectionCard: Component<CollectionCardProps> = (props) => {
  const handleClick = () => {
    props.onCardClick(props.collection);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      class={`${cards.background} rounded-lg p-4 border ${cards.border} hover:shadow-lg transition-shadow cursor-pointer`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View ${props.collection.name || props.collection.title}`}
    >
      <div class="flex justify-between items-start mb-2">
        <h3 class={`font-semibold text-lg ${utils.textPrimary} truncate flex-1 mr-2`}>
          {props.collection.name || props.collection.title}
        </h3>
        <div class="flex gap-1">
          <Show when={props.collection.isDefault}>
            <span class="text-xs px-2 py-1 rounded bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
              Default
            </span>
          </Show>
          <Show when={props.collection.isPublic != null}>
            <span class={`text-xs px-2 py-1 rounded ${
              props.collection.isPublic ?
                'bg-semantic-success-50 text-semantic-success-700 dark:bg-semantic-success-700/20 dark:text-semantic-success-500' :
                `${utils.accentBackground} ${utils.textPrimary}`
            }`}>
              {props.collection.isPublic ? 'Public' : 'Private'}
            </span>
          </Show>
        </div>
      </div>

      <div class={`flex justify-between items-center ${utils.textSecondary}`}>
        <span class={utils.textSecondary}>
          {props.formatStats(props.collection)}
        </span>
        <Show when={props.collection.updatedAt ?? props.collection.createdAt}>
          <span class={utils.textSecondary}>
            {(() => {
              const dateToUse = props.collection.updatedAt ?? props.collection.createdAt;
              return dateToUse ? new Date(dateToUse).toLocaleDateString() : '';
            })()}
          </span>
        </Show>
      </div>
    </div>
  );
};

export default CollectionCard;
