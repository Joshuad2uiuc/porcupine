import { createSignal, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import { Button, Icon } from '../../shared/components';
import { utils, cards, shadows, status, typography } from '../../shared/styles/tailwind-patterns';

// Helper function to handle file import
function handleFileImport(
  file: File,
  setMessage: (msg: string) => void,
  getMessage: () => string,
  setIsLoading: (loading: boolean) => void
) {
  setIsLoading(true);
  setMessage('');

  file.text().then(fileContent => {
    const contentType = file.name.endsWith('.csv') ?
      'text/csv' :
      'application/json';

    return apiClient.importBulkContent(fileContent, contentType);
  }).then(result => {
    setMessage(
      `Import successful! Processed: ${result.summary.processed}, ` +
      `Failed: ${result.summary.failed}`
    );

    const errors = result.errors;
    if (errors && errors.length > 0) {
      const currentMessage = getMessage();
      setMessage(`${currentMessage}\nErrors: ${errors.join(', ')}`);
    }

    setIsLoading(false);
  }).catch(error => {
    setMessage(`Import failed: ${error.message}`);
    setIsLoading(false);
  });
}

// Helper component for notice section
function ComingSoonNotice() {
  return (
    <div class={`${status.warning} border-l-4 border-yellow-500 p-4 rounded-lg`}>
      <div class="flex items-start gap-3">
        <Icon name="exclamation-triangle" size={20} class="text-semantic-warning-600 mt-0.5 flex-shrink-0" />
        <div>
          <h3 class="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
            General Import/Export Not Yet Implemented
          </h3>
          <p class={`${typography.smallText} text-yellow-700 dark:text-yellow-300`}>
            CSV/JSON import for general content and library export features are
            planned but not yet available. Currently, only book import via ISBN
            is supported in the "Import Books" tab.
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper component for import section
function ImportSection(props: {
  onImport: (e: Event) => void;
  fileInput: HTMLInputElement | null;
  setFileInput: (el: HTMLInputElement | null) => void;
}) {
  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-6 opacity-60`}>
      <h2 class={`text-xl font-bold mb-4 ${utils.textPrimary} flex items-center gap-2`}>
        Import Content
        <span class="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full">
          Coming Soon
        </span>
      </h2>

      <form onSubmit={(e) => { props.onImport(e); }} class="space-y-4">
        <div>
          <label class={`block ${typography.smallText} font-medium mb-2 ${utils.textSecondary}`}>
            Select file to import (CSV or JSON):
            <input
              ref={props.setFileInput}
              type="file"
              accept=".csv,.json"
              aria-label="Select file to import (CSV or JSON)"
              class={`block w-full mt-2 ${typography.smallText} ${utils.textPrimary} ` +
                `border ${cards.border} rounded-lg cursor-not-allowed ` +
                `${cards.background} focus:outline-none`}
              disabled={true}
            />
          </label>
        </div>

        <Button
          type="submit"
          disabled={true}
          class="px-4 py-2 cursor-not-allowed"
          variant="secondary"
        >
          Import (Not Yet Available)
        </Button>
      </form>
    </div>
  );
}

// Helper component for export section
function ExportSection() {
  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-6 opacity-60`}>
      <h2 class={`text-xl font-bold mb-4 ${utils.textPrimary} flex items-center gap-2`}>
        Export Library
        <span class="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full">
          Coming Soon
        </span>
      </h2>

      <div class="flex gap-4">
        <Button
          onClick={() => {}}
          disabled={true}
          class="px-4 py-2 cursor-not-allowed"
          variant="secondary"
        >
          Export as JSON (Not Yet Available)
        </Button>

        <Button
          onClick={() => {}}
          disabled={true}
          variant="secondary"
          class="px-4 py-2 cursor-not-allowed"
        >
          Export as CSV (Not Yet Available)
        </Button>
      </div>
    </div>
  );
}

export function ImportExport() {
  const [message, setMessage] = createSignal<string>('');
  const [_isLoading, setIsLoading] = createSignal(false);
  const [fileInput, setFileInput] = createSignal<HTMLInputElement | null>(null);

  // Note: This component shows planned features that are not yet implemented

  // Import function
  const handleImport = (event: Event) => {
    event.preventDefault();
    const input = fileInput();
    const file = input?.files?.[0];

    if (!file) {
      setMessage('Please select a file to import');
      return;
    }

    handleFileImport(file, setMessage, message, setIsLoading);
  };


  return (
    <div class="p-6 space-y-6">
      <ComingSoonNotice />

      <ImportSection
        onImport={(e) => {
          handleImport(e);
        }}
        fileInput={fileInput()}
        setFileInput={setFileInput}
      />

      <ExportSection />

      {/* Implementation Status */}
      <div class={`${cards.background} rounded-lg ${shadows.sm} p-6`}>
        <h3 class={`text-lg font-semibold mb-3 ${utils.textPrimary}`}>
          Available Import Options
        </h3>
        <div class="space-y-3">
          <div class="flex items-center gap-3">
            <Icon name="shield-check" size={20} class="text-semantic-success-500" />
            <span class={utils.textPrimary}>
              Book Import via ISBN (Available in "Import Books" tab)
            </span>
          </div>
          <div class="flex items-center gap-3">
            <Icon name="exclamation-triangle" size={20} class="text-semantic-warning-500" />
            <span class={utils.textSecondary}>
              General content import/export (Coming soon)
            </span>
          </div>
        </div>
      </div>

      <Show when={message()}>
        <div class={`mt-4 p-4 rounded-lg ${
          message().includes('error') || message().includes('Error') ?
            status.error :
            status.success
        }`}>
          {message()}
        </div>
      </Show>
    </div>
  );
}
