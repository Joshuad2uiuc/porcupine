import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { utils, typography } from '../../../shared/styles/tailwind-patterns';

interface ProgressResult {
  processed: number;
  total: number;
  currentItem?: string;
}

interface ImportProgressBarProps {
  progress: ProgressResult | null;
}

export const ImportProgressBar: Component<ImportProgressBarProps> = (props) => {
  return (
    <Show when={props.progress}>
      {(prog) => (
        <div class="mb-4">
          <div class="flex justify-between items-center mb-2">
            <span class={`${typography.smallText} font-medium ${utils.textPrimary}`}>
              Importing content ({prog().processed}/{prog().total})
            </span>
            <Show when={prog().currentItem}>
              <span class={`text-xs ${utils.textSecondary}`}>
                Processing: {prog().currentItem}
              </span>
            </Show>
          </div>
          <div class={`w-full ${utils.pressedBackground} rounded-full h-2.5`}>
            <div
              class="bg-primary-600 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(prog().processed / prog().total) * 100}%` }}
            />
          </div>
        </div>
      )}
    </Show>
  );
};
