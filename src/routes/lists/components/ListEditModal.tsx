import { For, Show } from 'solid-js';

import { Button, Input } from '../../../shared/components';
import { cards, utils, status, typography } from '../../../shared/styles/tailwind-patterns';

interface ListEditModalProps {
  isOpen: boolean;
  formData: {
    title: string;
    description: string;
    isPublic: boolean;
  };
  errors: string[];
  onClose: () => void;
  onSubmit: () => void;
  onUpdateField: (field: string, value: string | boolean) => void;
}

export function ListEditModal(props: ListEditModalProps) {
  return (
    <Show when={props.isOpen}>
      <div class="fixed inset-0 ${utils.subtleBackground}0/75 ${utils.pageBackground}/75 flex items-center justify-center p-4 z-50">
        <div class={`${cards.background} rounded-lg shadow-xl max-w-md w-full`}>
          <div class={`px-6 py-4 border-b ${cards.border}`}>
            <h3 class={`text-lg font-semibold ${utils.textPrimary}`}>
              Edit List
            </h3>
          </div>

          <div class="p-6 space-y-4">
            <div>
              <span class={`block ${typography.smallText} font-medium ${utils.textSecondary} mb-1`}>
                List Title *
              </span>
              <Input
                value={props.formData.title}
                onInput={(e) => props.onUpdateField('title', e.target.value)}
                placeholder="Enter list title"
                aria-label="List Title"
                class="w-full"
              />
            </div>

            <div>
              <span class={`block ${typography.smallText} font-medium ${utils.textSecondary} mb-1`}>
                Description
              </span>
              <textarea
                value={props.formData.description}
                onInput={(e) => props.onUpdateField('description', e.target.value)}
                placeholder="Optional description"
                rows="3"
                aria-label="List Description"
                class={`w-full px-3 py-2 border ${cards.border} rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${cards.background}`}
              />
            </div>

            <div>
              <label class="flex items-center">
                <input
                  type="checkbox"
                  checked={props.formData.isPublic}
                  onChange={(e) => props.onUpdateField('isPublic', e.target.checked)}
                  aria-label="Make this list public"
                  class="mr-2"
                />
                <span class={`${typography.smallText} ${utils.textSecondary}`}>
                  Make this list public
                </span>
              </label>
            </div>

            <Show when={props.errors.length > 0}>
              <div class={`${status.error} border rounded-lg p-3`}>
                <For each={props.errors}>{(errorMsg) => (
                  <p class={typography.smallText}>{errorMsg}</p>
                )}</For>
              </div>
            </Show>
          </div>

          <div class={`px-6 py-4 border-t ${cards.border} flex justify-end space-x-3`}>
            <Button variant="outline" onClick={props.onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={props.onSubmit}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
