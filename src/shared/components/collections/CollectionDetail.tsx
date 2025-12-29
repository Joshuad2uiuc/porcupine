import { useNavigate } from '@solidjs/router';
import { For, Show } from 'solid-js';

import { Content } from '../../../features/content';
import { status } from '../../styles/tailwind-patterns';
import Button from '../Button';
import Icon from '../Icon';

import CollectionDetailHeader from './CollectionDetailHeader';
import CollectionEmptyState from './CollectionEmptyState';
import CollectionItemActions from './CollectionItemActions';

export interface CollectionItem {
  id: string;
  title?: string;
  name?: string;
  type?: string;
  author?: string;
  addedAt?: string;
  url?: string;
  // Required by ContentData
  inLibrary: boolean;
  hasRead: boolean;
  wantToRead: boolean;
  [key: string]: unknown; // Allow other content properties
}

export interface Collection {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  itemCount?: number;
  isPublic?: boolean;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
  ownerId?: string;
}

interface CollectionDetailProps {
  collection: () => Collection | null;
  items: () => CollectionItem[];
  loading: () => boolean;
  error: () => string | null;
  collectionType: 'queue' | 'list';
  backPath?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onRemoveItem?: (itemId: string) => void;
  onMoveItemUp?: (itemId: string) => void;
  onMoveItemDown?: (itemId: string) => void;
  onRefetch?: () => void;
  viewContext?: 'owner' | 'viewer';
}

export default function CollectionDetail(props: CollectionDetailProps) {
  const navigate = useNavigate();
  const isOwner = () => props.viewContext === 'owner';

  return (
    <div class="space-y-6">
      {/* Header */}
      <CollectionDetailHeader
        collection={props.collection}
        loading={props.loading}
        items={props.items}
        collectionType={props.collectionType}
        backPath={props.backPath}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        viewContext={props.viewContext}
        {...(props.backPath ? { onBackClick: () => navigate(props.backPath as string) } : {})}
      />

      {/* Loading State */}
      <Show when={props.loading()}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Error State */}
      <Show when={props.error()}>
        <div class={`${status.error} border rounded-lg p-4`}>
          <div class="flex items-center gap-2 mb-2">
            <Icon name="exclamation-triangle" size={20} />
            <span class="font-semibold">Error</span>
          </div>
          <p>{props.error()}</p>
          <Show when={props.onRefetch}>
            <Button
              variant="outline"
              size="sm"
              onClick={props.onRefetch}
              class="mt-3"
            >
              Try Again
            </Button>
          </Show>
        </div>
      </Show>

      {/* Items Feed */}
      <Show when={!props.loading() && !props.error()}>
        <Show
          when={props.items().length > 0}
          fallback={<CollectionEmptyState collectionType={props.collectionType} />}
        >
          <div class="flex flex-col gap-6">
            <For each={props.items()}>
              {(item, index) => (
                <div class="relative group">
                  <Content
                    item={{
                      ...item,
                      title: item.title ?? '',
                      type: (item.type ?? 'other') as 'article' | 'essay' | 'blog' | 'book' | 'paper' | 'magazine' | 'newspaper' | 'other',
                      author: typeof item.author === 'string' ? { name: item.author } : item.author
                    }}
                    onLibraryRefresh={props.onRefetch}
                    onQueueRefresh={props.onRefetch}
                    onListRefresh={props.onRefetch}
                    onReadingStatusRefresh={props.onRefetch}
                    viewContext={props.viewContext}
                  />

                  {/* Owner Actions Overlay */}
                  <Show when={isOwner()}>
                    <CollectionItemActions
                      itemId={item.id}
                      itemIndex={index()}
                      totalItems={props.items().length}
                      onRemoveItem={props.onRemoveItem}
                      onMoveItemUp={props.onMoveItemUp}
                      onMoveItemDown={props.onMoveItemDown}
                    />
                  </Show>
                </div>
              )}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}
