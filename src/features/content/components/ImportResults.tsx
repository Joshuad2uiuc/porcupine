import type { Component } from 'solid-js';
import { For, Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, cards, shadows, status, typography } from '../../../shared/styles/tailwind-patterns';

interface ProgressResult {
  imported: number;
  failed: number;
  errors?: string[];
  readingListsCreated?: string[];
}

interface ImportResult {
  batchId: string;
  totalItems: number;
  contentType: 'book' | 'article';
}

interface ImportResultsProps {
  importResult: ImportResult | null;
  progress: ProgressResult | null;
}

export const ImportResults: Component<ImportResultsProps> = (props) => {
  return (
    <Show when={props.importResult}>
      <div class={`${cards.background} rounded-lg ${shadows.sm} p-6`}>
        <h3 class={`text-lg font-semibold mb-3 ${utils.textPrimary}`}>Import Summary</h3>

        <div class="grid grid-cols-2 gap-4 mb-4">
          <div class={`p-3 rounded-lg ${status.success}`}>
            <div class={`${typography.smallText} font-medium`}>Successfully Imported</div>
            <div class={`${typography.pageTitle} font-bold`}>{props.progress?.imported ?? 0}</div>
          </div>

          <Show when={(props.progress?.failed ?? 0) > 0}>
            <div class={`p-3 rounded-lg ${status.error}`}>
              <div class={`${typography.smallText} font-medium`}>Failed</div>
              <div class={`${typography.pageTitle} font-bold`}>{props.progress?.failed ?? 0}</div>
            </div>
          </Show>
        </div>

        <Show when={(() => {
          const prog = props.progress;
          return prog?.errors && prog.errors.length > 0 ? prog.errors : null;
        })()}>
          {(errors) => (
            <div>
              <h4 class={`${typography.smallText} font-medium mb-2 ${utils.textSecondary}`}>Errors:</h4>
              <ul class={`${typography.smallText} space-y-1 ${utils.textSecondary}`}>
                <For each={errors()}>
                  {(error) => (
                    <li class="flex items-start gap-2">
                      <Icon name="exclamation-triangle" size={14} class="text-semantic-error-500 mt-0.5 flex-shrink-0" />
                      {error}
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </Show>

        <Show when={(() => {
          const prog = props.progress;
          return prog?.readingListsCreated && prog.readingListsCreated.length > 0 ? prog.readingListsCreated : null;
        })()}>
          {(lists) => (
            <div class="mt-4">
              <h4 class={`${typography.smallText} font-medium mb-2 ${utils.textSecondary}`}>Reading Lists Created:</h4>
              <ul class={`${typography.smallText} space-y-1 ${utils.textSecondary}`}>
                <For each={lists()}>
                  {(listName) => (
                    <li class="flex items-start gap-2">
                      <Icon name="bookmark" size={14} class="text-semantic-success-500 mt-0.5 flex-shrink-0" />
                      {listName}
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </Show>
      </div>
    </Show>
  );
};
