import type { Component } from 'solid-js';

import { Input } from '../../../shared/components';
import { forms } from '../../../shared/styles/tailwind-patterns';

import type { EditFormData } from './ContentEditMode';

interface ContentEditFormBasicFieldsProps {
  editForm: EditFormData;
  setEditForm: (data: EditFormData | ((prev: EditFormData) => EditFormData)) => void;
}

export const ContentEditFormBasicFields: Component<ContentEditFormBasicFieldsProps> = (props) => {
  return (
    <>
      <div>
        <span class={`${forms.label} mb-2`}>
          Title *
        </span>
        <Input
          value={props.editForm.title}
          onInput={(e) => props.setEditForm((prev: EditFormData) => ({ ...prev, title: e.currentTarget.value }))}
          placeholder="Enter content title"
          aria-label="Content Title"
          required
        />
      </div>

      <div>
        <span class={`${forms.label} mb-2`}>
          Description
        </span>
        <textarea
          value={props.editForm.description}
          onInput={(e) => props.setEditForm((prev: EditFormData) => ({ ...prev, description: e.currentTarget.value }))}
          placeholder="Enter content description"
          aria-label="Content Description"
          rows={4}
          class={`${forms.inputBase} ${forms.inputFocus} w-full rounded-lg border`}
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span class={`${forms.label} mb-2`}>
            Type *
          </span>
          <select
            value={props.editForm.type}
            onChange={(e) => props.setEditForm((prev: EditFormData) => ({ ...prev, type: e.currentTarget.value }))}
            aria-label="Content Type"
            class={`${forms.inputBase} ${forms.inputFocus} w-full rounded-lg border`}
            required
          >
            <option value="">Select type</option>
            <option value="ARTICLE">Article</option>
            <option value="BOOK">Book</option>
            <option value="PAPER">Paper</option>
            <option value="ESSAY">Essay</option>
            <option value="BLOG">Blog</option>
            <option value="MAGAZINE">Magazine</option>
            <option value="NEWSPAPER">Newspaper</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div>
          <span class={`${forms.label} mb-2`}>
            URL
          </span>
          <Input
            value={props.editForm.url}
            onInput={(e) => props.setEditForm((prev: EditFormData) => ({ ...prev, url: e.currentTarget.value }))}
            placeholder="https://example.com"
            aria-label="Content URL"
            type="url"
          />
        </div>
      </div>
    </>
  );
};
