import type { JSX } from 'solid-js';
import { Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { status, typography } from '../../../shared/styles/tailwind-patterns';

interface FormMessagesProps {
  successMessage?: string;
  hasError?: boolean;
  errorMessage?: string;
}

export function FormMessages(props: FormMessagesProps): JSX.Element {
  return (
    <>
      {/* Success Message */}
      <Show when={props.successMessage}>
        <div class={`p-4 rounded-lg border ${status.success}`}>
          <div class="flex items-center gap-3">
            <Icon name="check-circle" class="w-5 h-5 text-semantic-success-500" />
            <div>
              <p class="font-medium">{props.successMessage}</p>
              <p class={`${typography.smallText} mt-1 opacity-80`}>
                Redirecting to home page...
              </p>
            </div>
          </div>
        </div>
      </Show>

      {/* Error Message */}
      <Show when={props.hasError && props.errorMessage}>
        <div class={`p-4 rounded-lg border ${status.error}`}>
          <div class="flex items-center gap-3">
            <Icon name="x-circle" class="w-5 h-5 text-semantic-error-500" />
            <div>
              <p class="font-medium">Error</p>
              <p class={`${typography.smallText} mt-1`}>{props.errorMessage}</p>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
