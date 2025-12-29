import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { utils } from '../../styles/tailwind-patterns';
import Button from '../Button';
import Icon from '../Icon';

import type { Collection } from './CollectionDetail';

interface CollectionDetailHeaderProps {
  collection: () => Collection | null;
  loading: () => boolean;
  items: () => { length: number };
  collectionType: 'queue' | 'list';
  backPath?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  viewContext?: 'owner' | 'viewer';
  onBackClick?: () => void;
}

const CollectionDetailHeader: Component<CollectionDetailHeaderProps> = (props) => {
  const collection = () => props.collection();
  const isOwner = () => props.viewContext === 'owner';

  const getCollectionName = () => {
    const coll = collection();
    return coll?.name ?? coll?.title;
  };

  return (
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">

        <Show when={!props.loading() && collection()}>
          <div>
            <h1 class={`text-2xl font-bold ${utils.textPrimary}`}>
              {getCollectionName()}
            </h1>
            <Show when={collection()?.description}>
              <p class={`text-sm ${utils.textSecondary} mt-1`}>
                {collection()?.description}
              </p>
            </Show>
            <div class="flex items-center gap-2 mt-2">
              <span class={`text-sm ${utils.textSecondary}`}>
                {props.items().length} items
              </span>
              <Show when={collection()?.isDefault}>
                <span class="text-xs px-2 py-1 rounded bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                  Default
                </span>
              </Show>
              <Show when={collection()?.isPublic != null}>
                <span class={`text-xs px-2 py-1 rounded ${
                  collection()?.isPublic ?
                    'bg-semantic-success-50 text-semantic-success-700 dark:bg-semantic-success-700/20 dark:text-semantic-success-400' :
                    `${utils.accentBackground} text-gray-800 dark:bg-gray-700 dark:text-gray-200`
                }`}>
                  {collection()?.isPublic ? 'Public' : 'Private'}
                </span>
              </Show>
            </div>
          </div>
        </Show>
      </div>

      <Show when={isOwner()}>
        <div class="flex gap-2">
          <Show when={props.onEdit}>
            <Button variant="outline" size="sm" onClick={props.onEdit}>
              <Icon name="pencil" size={16} />
              Edit
            </Button>
          </Show>
          <Show when={props.onDelete}>
            <Button variant="outline" size="sm" onClick={props.onDelete}>
              <Icon name="trash" size={16} />
              Delete
            </Button>
          </Show>
        </div>
      </Show>
    </div>
  );
};

export default CollectionDetailHeader;
