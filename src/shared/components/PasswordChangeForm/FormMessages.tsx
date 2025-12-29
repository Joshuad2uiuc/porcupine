import { Show, For } from 'solid-js';
import type { Component } from 'solid-js';

import { status, forms } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

interface ErrorMessagesProps {
  errors: string[];
}

export const ErrorMessages: Component<ErrorMessagesProps> = (props) => {
  return (
    <Show when={props.errors.length > 0}>
      <div class={`${status.error} rounded-md p-3 space-y-1`}>
        <For each={props.errors}>{(error) => (
          <div class="flex items-start gap-2">
            <Icon name="warning" size={16} class="text-semantic-error-500 mt-0.5 flex-shrink-0" />
            <span class={forms.errorText}>{error}</span>
          </div>
        )}</For>
      </div>
    </Show>
  );
};

interface SuccessMessageProps {
  message: string;
}

export const SuccessMessage: Component<SuccessMessageProps> = (props) => {
  return (
    <Show when={props.message}>
      <div class={`${status.success} rounded-md p-3`}>
        <div class="flex items-start gap-2">
          <Icon name="check-circle" size={16} class="text-semantic-success-500 mt-0.5 flex-shrink-0" />
          <span class={forms.successText}>{props.message}</span>
        </div>
      </div>
    </Show>
  );
};
