/**
 * Libib Importer Component
 *
 * A comprehensive UI for importing books from Libib CSV exports.
 * Handles file upload, parsing, progress tracking, and error display.
 */
/* eslint-disable max-lines-per-function, tailwind-patterns/no-hardcoded-colors */
/* eslint-disable tailwind-patterns/no-hardcoded-grays, tailwind-patterns/enforce-pattern-imports, no-void */

import type { Component } from 'solid-js';
import { Show, For, createMemo } from 'solid-js';

import { useLibibImport } from '../hooks/useLibibImport';
import type { ImportState, FailedImport, SkippedRow } from '../types';

import { Button, Icon } from '~/shared/components';
import { cards, typography, buttons, utils, status, spacing, animations } from '~/shared/styles/tailwind-patterns';



// Constants
const PERCENT_MULTIPLIER = 100;

/**
 * Progress bar component
 */
const ImportProgressBar: Component<{ state: ImportState }> = (props) => {
  const progressPercent = createMemo(() => {
    if (props.state.totalBooks === 0) {
      return 0;
    }
    return Math.round((props.state.processed / props.state.totalBooks) * PERCENT_MULTIPLIER);
  });

  return (
    <div class="mb-4">
      <div class="flex justify-between items-center mb-2">
        <span class={`${typography.smallText} font-medium ${utils.textPrimary}`}>
          Importing books ({props.state.processed}/{props.state.totalBooks})
        </span>
        <span class={`text-xs ${utils.textSecondary}`}>
          {progressPercent()}%
        </span>
      </div>
      <div class={`w-full ${utils.pressedBackground} rounded-full h-2.5`}>
        <div
          class="bg-primary-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercent()}%` }}
        />
      </div>
      <Show when={props.state.currentBook}>
        <p class={`mt-2 text-xs ${utils.textTertiary} truncate`}>
          Processing: {props.state.currentBook}
        </p>
      </Show>
    </div>
  );
};

/**
 * Stats display during/after import
 */
const ImportStats: Component<{ state: ImportState }> = (props) => {
  return (
    <div class="grid grid-cols-2 gap-3 mt-4">
      <div class={`${utils.subtleBackground} rounded-lg p-3`}>
        <div class="flex items-center gap-2">
          <Icon name="check-circle" size={16} class="text-green-500" />
          <span class={typography.smallText}>Imported</span>
        </div>
        <p class={`${typography.subsectionTitle} mt-1`}>{props.state.imported}</p>
      </div>

      <div class={`${utils.subtleBackground} rounded-lg p-3`}>
        <div class="flex items-center gap-2">
          <Icon name="books" size={16} class="text-blue-500" />
          <span class={typography.smallText}>Added to Library</span>
        </div>
        <p class={`${typography.subsectionTitle} mt-1`}>{props.state.addedToLibrary}</p>
      </div>

      <div class={`${utils.subtleBackground} rounded-lg p-3`}>
        <div class="flex items-center gap-2">
          <Icon name="circle" size={16} class="text-gray-500" />
          <span class={typography.smallText}>Already in Library</span>
        </div>
        <p class={`${typography.subsectionTitle} mt-1`}>{props.state.skipped}</p>
      </div>

      <div class={`${utils.subtleBackground} rounded-lg p-3`}>
        <div class="flex items-center gap-2">
          <Icon name="warning" size={16} class="text-red-500" />
          <span class={typography.smallText}>Failed</span>
        </div>
        <p class={`${typography.subsectionTitle} mt-1`}>{props.state.failed.length}</p>
      </div>
    </div>
  );
};

/**
 * Failed imports list
 */
const FailedImportsList: Component<{ failed: FailedImport[] }> = (props) => {
  return (
    <Show when={props.failed.length > 0}>
      <div class="mt-4">
        <details class={`${utils.subtleBackground} rounded-lg`}>
          <summary class={`cursor-pointer p-3 ${typography.smallText} font-medium ${utils.textPrimary} hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg`}>
            <span class="ml-2">Failed Books ({props.failed.length})</span>
          </summary>
          <div class="p-3 pt-0 max-h-48 overflow-y-auto">
            <For each={props.failed}>
              {(item) => (
                <div class={`py-2 border-b ${utils.border} last:border-b-0`}>
                  <p class={`${typography.smallText} font-medium ${utils.textPrimary} truncate`}>
                    {item.title}
                  </p>
                  <p class={`text-xs ${utils.textTertiary}`}>
                    ISBN: {item.isbn}
                  </p>
                  <p class={'text-xs text-red-500 dark:text-red-400'}>
                    {item.reason}
                  </p>
                </div>
              )}
            </For>
          </div>
        </details>
      </div>
    </Show>
  );
};

/**
 * Skipped rows from CSV parsing
 */
const SkippedRowsList: Component<{ skipped: SkippedRow[] }> = (props) => {
  return (
    <Show when={props.skipped.length > 0}>
      <div class="mt-4">
        <details class={`${status.warning} rounded-lg`}>
          <summary class={`cursor-pointer p-3 ${typography.smallText} font-medium`}>
            <span class="ml-2">Skipped Rows ({props.skipped.length})</span>
          </summary>
          <div class="p-3 pt-0 max-h-32 overflow-y-auto">
            <For each={props.skipped}>
              {(row) => (
                <div class="py-1 text-xs">
                  Row {row.rowIndex}: {row.title ?? 'Unknown'} - {row.reason}
                </div>
              )}
            </For>
          </div>
        </details>
      </div>
    </Show>
  );
};

/**
 * File upload dropzone
 */
const FileUpload: Component<{
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}> = (props) => {
  let fileInputRef: HTMLInputElement | undefined;

  const handleFileChange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      props.onFileSelect(file);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file?.name.endsWith('.csv')) {
      props.onFileSelect(file);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef?.click();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      class={`border-2 border-dashed ${utils.border} rounded-lg p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 ${animations.colorTransition}`}
      onClick={() => fileInputRef?.click()}
      onKeyDown={handleKeyDown}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        aria-label="Upload Libib CSV file"
        class="hidden"
        onChange={handleFileChange}
        disabled={props.isLoading}
      />
      <Icon name="upload" size={32} class={`mx-auto mb-3 ${utils.textTertiary}`} />
      <p class={`${typography.smallText} font-medium ${utils.textPrimary}`}>
        Drop your Libib CSV here
      </p>
      <p class={`text-xs ${utils.textTertiary} mt-1`}>
        or click to browse
      </p>
      <p class={`text-xs ${utils.textMuted} mt-3`}>
        Supported: library_*.csv from Libib export
      </p>
    </div>
  );
};

/**
 * Main Libib Importer component
 */
const LibibImporter: Component = () => {
  const { state, parseResult, parseFile, startImport, cancelImport, reset } = useLibibImport();

  const handleFileSelect = (file: File) => {
    void parseFile(file);
  };

  const handleStartImport = () => {
    void startImport('Libib');
  };

  const currentState = () => state();
  const currentParseResult = () => parseResult();

  return (
    <div class={`${cards.content} ${spacing.cardContent}`}>
      <div class="flex items-center justify-between mb-4">
        <h3 class={typography.subsectionTitle}>
          <Icon name="book" size={20} class="inline mr-2" />
          Import from Libib
        </h3>
        <Show when={currentState().status !== 'idle'}>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            class={`${buttons.ghost} ${buttons.sm}`}
          >
            <Icon name="x" size={14} class="mr-1" />
            Reset
          </Button>
        </Show>
      </div>

      {/* Idle state - file upload */}
      <Show when={currentState().status === 'idle'}>
        <FileUpload onFileSelect={handleFileSelect} isLoading={false} />
        <p class={`${typography.smallText} mt-4 ${utils.textTertiary}`}>
          Export your library from Libib and upload the CSV file here.
          Books will be imported to your library and added to a "Libib" list.
        </p>
      </Show>

      {/* Parsing state */}
      <Show when={currentState().status === 'parsing'}>
        <div class="text-center py-8">
          <div class={`${status.loading.spinner} mx-auto mb-3`} />
          <p class={`${typography.smallText} ${utils.textSecondary}`}>
            Parsing CSV file...
          </p>
        </div>
      </Show>

      {/* Ready state - show parsed results and start button */}
      <Show when={currentState().status === 'ready' && currentParseResult()}>
        <div class={`${status.success} rounded-lg p-4 mb-4`}>
          <div class="flex items-center gap-2">
            <Icon name="check-circle" size={20} />
            <span class={typography.smallText}>
              Found <strong>{currentState().totalBooks}</strong> books ready to import
            </span>
          </div>
        </div>

        <SkippedRowsList skipped={currentParseResult()?.skippedRows ?? []} />

        <div class="mt-4 flex gap-3">
          <Button
            onClick={handleStartImport}
            class={`${buttons.primary} ${buttons.md} flex-1`}
          >
            <Icon name="download" size={16} class="mr-2" />
            Start Import
          </Button>
          <Button
            variant="secondary"
            onClick={reset}
            class={`${buttons.secondary} ${buttons.md}`}
          >
            Cancel
          </Button>
        </div>
      </Show>

      {/* Importing state */}
      <Show when={currentState().status === 'importing'}>
        <ImportProgressBar state={currentState()} />
        <ImportStats state={currentState()} />

        <div class="mt-4">
          <Button
            variant="secondary"
            onClick={cancelImport}
            class={`${buttons.secondary} ${buttons.md} w-full`}
          >
            <Icon name="x" size={16} class="mr-2" />
            Cancel Import
          </Button>
        </div>
      </Show>

      {/* Complete state */}
      <Show when={currentState().status === 'complete'}>
        <div class={`${status.success} rounded-lg p-4 mb-4`}>
          <div class="flex items-center gap-2">
            <Icon name="check-circle" size={20} />
            <span class={`${typography.smallText} font-medium`}>
              Import Complete!
            </span>
          </div>
        </div>

        <ImportStats state={currentState()} />
        <FailedImportsList failed={currentState().failed} />

        <div class="mt-4 flex gap-3">
          <Button
            onClick={reset}
            class={`${buttons.primary} ${buttons.md} flex-1`}
          >
            <Icon name="upload" size={16} class="mr-2" />
            Import Another File
          </Button>
          <Button
            variant="secondary"
            onClick={() => { window.location.href = '/library'; }}
            class={`${buttons.secondary} ${buttons.md}`}
          >
            View Library
          </Button>
        </div>
      </Show>

      {/* Cancelled state */}
      <Show when={currentState().status === 'cancelled'}>
        <div class={`${status.warning} rounded-lg p-4 mb-4`}>
          <div class="flex items-center gap-2">
            <Icon name="warning" size={20} />
            <span class={`${typography.smallText} font-medium`}>
              Import Cancelled
            </span>
          </div>
        </div>

        <ImportStats state={currentState()} />
        <FailedImportsList failed={currentState().failed} />

        <div class="mt-4">
          <Button
            onClick={reset}
            class={`${buttons.primary} ${buttons.md} w-full`}
          >
            Start Over
          </Button>
        </div>
      </Show>

      {/* Error state */}
      <Show when={currentState().status === 'error'}>
        <div class={`${status.error} rounded-lg p-4 mb-4`}>
          <div class="flex items-center gap-2">
            <Icon name="warning" size={20} />
            <span class={`${typography.smallText} font-medium`}>
              {currentState().errorMessage ?? 'An error occurred'}
            </span>
          </div>
        </div>

        <div class="mt-4">
          <Button
            onClick={reset}
            class={`${buttons.primary} ${buttons.md} w-full`}
          >
            Try Again
          </Button>
        </div>
      </Show>
    </div>
  );
};

export default LibibImporter;
