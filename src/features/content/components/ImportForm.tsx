import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { Button, Icon } from '../../../shared/components';
import { utils, forms, buttons, animations, typography } from '../../../shared/styles/tailwind-patterns';

interface ImportFormProps {
  isLoading: boolean;
  fileInput: HTMLInputElement | null;
  setFileInput: (input: HTMLInputElement) => void;
  onSubmit: (e: Event) => void;
  onDownloadTemplate: () => void;
}

export const ImportForm: Component<ImportFormProps> = (props) => {
  return (
    <form onSubmit={(e) => props.onSubmit(e)} class="space-y-4">
      <div>
        <label class={`block ${typography.smallText} font-medium mb-2 ${utils.textSecondary}`}>
          Select CSV file:
          <input
            ref={props.setFileInput}
            type="file"
            accept=".csv"
            aria-label="Select CSV file for import"
            class={`${forms.inputBase} ${forms.inputFocus} block w-full ${typography.smallText} cursor-pointer mt-1`}
            disabled={props.isLoading}
          />
        </label>
      </div>

      <div class="flex gap-3">
        <Button
          type="submit"
          disabled={props.isLoading}
          class={`${buttons.primary} px-4 py-2 ${animations.colorTransition}`}
        >
          <Show when={props.isLoading} fallback={
            <>
              <Icon name="upload" size={16} class="mr-2" />
              Import Content
            </>
          }>
            <div class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2" />
            Importing...
          </Show>
        </Button>

        <Button
          type="button"
          onClick={props.onDownloadTemplate}
          variant="secondary"
          class={`${buttons.secondary} px-4 py-2 ${animations.colorTransition}`}
          disabled={props.isLoading}
        >
          <Icon name="download" size={16} class="mr-2" />
          Download Template
        </Button>
      </div>
    </form>
  );
};
