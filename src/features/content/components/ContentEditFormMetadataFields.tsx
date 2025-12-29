import type { Component } from 'solid-js';

import { Input } from '../../../shared/components';
import { forms } from '../../../shared/styles/tailwind-patterns';

import type { EditFormData } from './ContentEditMode';

interface ContentEditFormMetadataFieldsProps {
  editForm: EditFormData;
  setEditForm: (data: EditFormData | ((prev: EditFormData) => EditFormData)) => void;
}

export const ContentEditFormMetadataFields: Component<ContentEditFormMetadataFieldsProps> = (props) => {
  return (
    <>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span class={`${forms.label} mb-2`}>
            Author Name
          </span>
          <Input
            value={props.editForm.authorName}
            onInput={(e) => props.setEditForm((prev: EditFormData) => ({
              ...prev,
              authorName: e.currentTarget.value
            }))}
            placeholder="Enter author name"
            aria-label="Author Name"
          />
        </div>

        <div>
          <span class={`${forms.label} mb-2`}>
            Published Date
          </span>
          <Input
            value={props.editForm.publishedDate}
            onInput={(e) => props.setEditForm((prev: EditFormData) => ({
              ...prev,
              publishedDate: e.currentTarget.value
            }))}
            placeholder="YYYY, YYYY-MM-DD, or -YYYY BCE"
            aria-label="Published Date"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <span class={`${forms.label} mb-2`}>
            Reading Time (minutes)
          </span>
          <Input
            value={props.editForm.readingTime}
            onInput={(e) => props.setEditForm((prev: EditFormData) => ({
              ...prev,
              readingTime: e.currentTarget.value
            }))}
            placeholder="30"
            aria-label="Reading Time in Minutes"
            type="number"
            min="1"
          />
        </div>

        <div>
          <span class={`${forms.label} mb-2`}>
            Pages
          </span>
          <Input
            value={props.editForm.pages}
            onInput={(e) => props.setEditForm((prev: EditFormData) => ({
              ...prev,
              pages: e.currentTarget.value
            }))}
            placeholder="250"
            aria-label="Number of Pages"
            type="number"
            min="1"
          />
        </div>
      </div>
    </>
  );
};
