import type { Component } from 'solid-js';

import { utils, cards, animations } from '../../../shared/styles/tailwind-patterns';

interface ListFormData {
  name: string;
  isPublic: boolean;
}

interface ListFormProps {
  formData: ListFormData;
  setFormData: (data: ListFormData) => void;
  isEditing: boolean;
  onSubmit: (e: Event) => void;
  onCancel: () => void;
}

export const ListForm: Component<ListFormProps> = (props) => {
  return (
    <form onSubmit={(e) => props.onSubmit(e)} class={`mb-6 p-4 rounded-lg ${utils.pageBackground}`}>
      <h4 class={`text-md font-medium mb-4 ${utils.textPrimary}`}>
        {props.isEditing ? 'Edit List' : 'Create New List'}
      </h4>
      <div class="space-y-4">
        <div>
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label for="list-name" id="list-name-label" class={`block text-sm font-medium mb-1 ${utils.textSecondary}`}>
            List Name <span class="text-semantic-error-500">*</span>
          </label>
          <input
            type="text"
            id="list-name"
            aria-labelledby="list-name-label"
            value={props.formData.name}
            onInput={(e) => props.setFormData({ ...props.formData, name: e.currentTarget.value })}
            placeholder="My awesome reading list"
            class={`w-full px-4 py-2 border rounded-md ${cards.background} ${cards.border} ${utils.textPrimary} focus:ring-2 focus:ring-primary-500 focus:outline-none`}
            required
          />
        </div>

        <div class="flex items-center">
          <input
            type="checkbox"
            id="is-public"
            aria-labelledby="is-public-label"
            checked={props.formData.isPublic}
            onChange={(e) => props.setFormData({ ...props.formData, isPublic: e.currentTarget.checked })}
            class="h-4 w-4 text-primary-600 focus:ring-primary-500 ${utils.borderStrong} rounded"
          />
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label for="is-public" id="is-public-label" class={`ml-2 block text-sm ${utils.textSecondary}`}>
            Make this list public
          </label>
        </div>

        <div class="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => props.onCancel()}
            class={`px-4 py-2 border rounded-md ${cards.border} ${utils.textSecondary} ${utils.hoverBackground} ${animations.colorTransition}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
          >
            {props.isEditing ? 'Save Changes' : 'Create List'}
          </button>
        </div>
      </div>
    </form>
  );
};
