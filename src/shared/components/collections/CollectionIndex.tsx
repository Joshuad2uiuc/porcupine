/* eslint-disable max-lines-per-function */
/* eslint-disable solid/reactivity */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { useNavigate } from '@solidjs/router';
import { For, Show } from 'solid-js';

import { SKELETON_LOADING_ITEMS_COUNT } from '../../constants/ui';
import { utils, cards, animations, status } from '../../styles/tailwind-patterns';
import Button from '../Button';

import CollectionCard from './CollectionCard';

export interface CollectionItem {
  id: string;
  userId?: string; // For compatibility with List and Queue types
  name: string;
  title?: string;
  itemCount?: number;
  isPublic?: boolean;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollectionFormData {
  name: string;
  title?: string;
  description?: string;
  isPublic: boolean;
  isDefault?: boolean;
}

interface CollectionIndexProps {
  // Data
  collections: () => CollectionItem[];
  loading: () => boolean;
  error: () => string | null;

  // Configuration
  collectionType: 'queue' | 'list';
  basePath: string;

  // Form state
  isCreateModalOpen: () => boolean;
  isEditModalOpen?: () => boolean;
  formData: () => CollectionFormData;
  formErrors: () => string[];

  // Actions
  onCreateClick: () => void;
  onCloseModal: () => void;
  onCloseEditModal?: () => void;
  onFormSubmit: () => void;
  onEditSubmit?: () => void;
  onFormFieldUpdate: (field: keyof CollectionFormData, value: string | boolean) => void;

  // Formatting
  formatStats: (item: CollectionItem) => string;
}

export default function CollectionIndex(props: CollectionIndexProps) {
  const navigate = useNavigate();

  // Handle clicking on a collection item
  const handleCollectionClick = (collection: CollectionItem) => {
    navigate(`${props.basePath}/${collection.id}`);
  };

  const getCollectionTitle = () => {
    return props.collectionType === 'list' ? 'Reading Lists' : 'Reading Queues';
  };

  const getCreateButtonText = () => {
    return props.collectionType === 'list' ? 'Create List' : 'Create Queue';
  };

  const getEmptyMessage = () => {
    return props.collectionType === 'list' ?
      "You haven't created any lists yet" :
      "You haven't created any queues yet";
  };

  return (
    <div class="space-y-6">
      {/* Header */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class={`text-2xl font-bold ${utils.textPrimary}`}>
            {getCollectionTitle()}
          </h2>
        </div>

        <Button
          onClick={props.onCreateClick}
          variant="primary"
          size="md"
        >
          {getCreateButtonText()}
        </Button>
      </div>

      {/* Loading State */}
      <Show when={props.loading()}>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <For each={Array.from({ length: SKELETON_LOADING_ITEMS_COUNT }, (_, i) => i + 1)}>
            {() => (
              <div class={`${cards.background} rounded-lg p-4 ${animations.loading}`}>
                <div class="animate-pulse">
                  <div class={`h-4 ${utils.border} rounded w-3/4 mb-3`} />
                  <div class={`h-3 ${utils.border} rounded w-1/2`} />
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>

      {/* Error State */}
      <Show when={props.error()}>
        <div class={`text-center py-8 ${status.error} border rounded-lg p-4`}>
          <div class={`${status.error} mb-2`}>⚠️ Error</div>
          <p>{props.error()}</p>
        </div>
      </Show>

      {/* Collections Grid */}
      <Show when={!props.loading() && !props.error()}>
        <Show
          when={props.collections().length > 0}
          fallback={
            <div class="text-center py-12">
              <p class={`text-lg mb-2 ${utils.textPrimary}`}>
                {getEmptyMessage()}
              </p>
              <p class={utils.textSecondary}>
                Click "{getCreateButtonText()}" to get started
              </p>
            </div>
          }
        >
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <For each={props.collections()}>
              {(collection) => (
                <CollectionCard
                  collection={collection}
                  onCardClick={handleCollectionClick}
                  formatStats={props.formatStats}
                />
              )}
            </For>
          </div>
        </Show>
      </Show>

      {/* Inline Create Form */}
      <Show when={props.isCreateModalOpen()}>
        <div class={`${cards.base} ${cards.background} rounded-lg p-6 space-y-4 ${animations.fadeIn}`}>
          <div class="flex justify-between items-center mb-4">
            <h3 class={`text-lg font-semibold ${utils.textPrimary}`}>
              {getCreateButtonText()}
            </h3>
            <button
              onClick={props.onCloseModal}
              class={`${utils.textSecondary} hover:${utils.textPrimary} transition-colors`}
              aria-label="Close form"
            >
              ✕
            </button>
          </div>

          <div>
            <label class={`block text-sm font-medium ${utils.textSecondary} mb-1`} for="collection-name-input">
              {props.collectionType === 'list' ? 'List Name' : 'Queue Name'} *
            </label>
            <input
              id="collection-name-input"
              type="text"
              value={props.formData().name}
              onInput={(e) => props.onFormFieldUpdate('name', e.target.value)}
              placeholder={`Enter ${props.collectionType} name`}
              class={`w-full px-3 py-2 border ${cards.border} rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${cards.background} ${utils.textPrimary}`}
            />
          </div>

          <Show when={props.collectionType === 'list'}>
            <div>
              <label class={`block text-sm font-medium ${utils.textSecondary} mb-1`} for="description-textarea">
                Description
              </label>
              <textarea
                id="description-textarea"
                value={props.formData().description ?? ''}
                onInput={(e) => props.onFormFieldUpdate('description', e.target.value)}
                placeholder="Optional description"
                rows="3"
                class={`w-full px-3 py-2 border ${cards.border} rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${cards.background} ${utils.textPrimary}`}
              />
            </div>
          </Show>

          <div class="space-y-3">
            <Show when={props.collectionType === 'queue'}>
              <div>
                <label class="flex items-center cursor-pointer" for="default-queue-checkbox">
                  <input
                    type="checkbox"
                    id="default-queue-checkbox"
                    checked={props.formData().isDefault}
                    onChange={(e) => props.onFormFieldUpdate('isDefault', e.target.checked)}
                    class="mr-2"
                  />
                  <span class={`text-sm ${utils.textSecondary}`}>
                    Make this my default queue
                  </span>
                </label>
              </div>
            </Show>
            <div>
              <label class="flex items-center cursor-pointer" for="public-collection-checkbox">
                <input
                  type="checkbox"
                  id="public-collection-checkbox"
                  checked={props.formData().isPublic}
                  onChange={(e) => props.onFormFieldUpdate('isPublic', e.target.checked)}
                  class="mr-2"
                />
                <span class={`text-sm ${utils.textSecondary}`}>
                  Make this {props.collectionType} public
                </span>
              </label>
            </div>
          </div>

          <Show when={props.formErrors().length > 0}>
            <div class={`${status.error} border rounded-lg p-3`}>
              <For each={props.formErrors()}>{(error) => (
                <p class={utils.textSecondary}>{error}</p>
              )}</For>
            </div>
          </Show>

          <div class="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={props.onCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" onClick={props.onFormSubmit}>
              Create {props.collectionType === 'list' ? 'List' : 'Queue'}
            </Button>
          </div>
        </div>
      </Show>
    </div>
  );
}
