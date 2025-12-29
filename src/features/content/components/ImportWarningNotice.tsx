import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { cards, shadows, utils } from '../../../shared/styles/tailwind-patterns';

interface ImportWarningNoticeProps {
  isLoading: boolean;
  hasProgress: boolean;
  hasImportResult: boolean;
}

export const ImportWarningNotice: Component<ImportWarningNoticeProps> = (props) => {
  return (
    <Show when={!props.isLoading && !props.hasProgress && !props.hasImportResult}>
      <div class={`${cards.background} rounded-lg ${shadows.sm} p-4 border-l-4 border-semantic-warning-500`}>
        <div class="flex items-start gap-3">
          <Icon name="warning" size={20} class="text-semantic-warning-500 mt-0.5 flex-shrink-0" />
          <div>
            <h4 class={`font-medium ${utils.textPrimary} mb-1`}>Large Import Notice</h4>
            <p class={`text-sm ${utils.textSecondary}`}>
              For large imports (50+ items), the import process includes rate limiting to avoid API limits.
              Content already in our database is processed instantly. New content may require API calls.
              Please do not close this page during import.
            </p>
          </div>
        </div>
      </div>
    </Show>
  );
};
