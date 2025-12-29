import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { Button } from '../../../shared/components';
import { typography } from '../../../shared/styles/tailwind-patterns';

import { ContentEditFormBasicFields } from './ContentEditFormBasicFields';
import { ContentEditFormMetadataFields } from './ContentEditFormMetadataFields';
import DomainAutocompleteInput from './DomainAutocompleteInput';

export interface EditFormData {
  title: string;
  description: string;
  type: string;
  url: string;
  readingTime: string;
  pages: string;
  publishedDate: string;
  authorName: string;
  domainName: string;
}

interface ContentEditModeProps {
  editForm: EditFormData;
  setEditForm: (data: EditFormData | ((prev: EditFormData) => EditFormData)) => void;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
}

export const ContentEditMode: Component<ContentEditModeProps> = (props) => {
  return (
    <div class="space-y-6">
      <h2 class={`${typography.sectionTitle} mb-6`}>
        Edit Content
      </h2>

      <ContentEditFormBasicFields
        editForm={props.editForm}
        setEditForm={props.setEditForm}
      />

      <ContentEditFormMetadataFields
        editForm={props.editForm}
        setEditForm={props.setEditForm}
      />

      <div>
        <DomainAutocompleteInput
          label="Source/Publisher"
          value={props.editForm.domainName}
          onInput={(value) => props.setEditForm((prev: EditFormData) => ({ ...prev, domainName: value }))}
          onSelect={(domain) => props.setEditForm((prev: EditFormData) => ({ ...prev, domainName: domain.name }))}
          placeholder="Enter source or publisher name"
        />
      </div>

      <div class="flex items-center justify-end gap-3 pt-6">
        <Button
          onClick={props.onCancel}
          variant="ghost"
          disabled={props.isSaving}
        >
          Cancel
        </Button>
        <Button
          onClick={props.onSave}
          variant="primary"
          disabled={(() => {
            const isFormInvalid = !props.editForm.title.trim() || !props.editForm.type;
            return props.isSaving || isFormInvalid;
          })()}
        >
          <Show when={props.isSaving} fallback="Save Changes">
            <div class="flex items-center">
              <div class="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2" />
              Saving...
            </div>
          </Show>
        </Button>
      </div>
    </div>
  );
};
