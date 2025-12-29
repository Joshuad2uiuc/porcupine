import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { shadows, status } from '../../../shared/styles/tailwind-patterns';

interface ImportStatusMessageProps {
  message: string | null;
}

export const ImportStatusMessage: Component<ImportStatusMessageProps> = (props) => {
  return (
    <Show when={props.message}>
      {(msg) => {
        const messageText = msg();
        const isError = messageText.includes('Error') || messageText.includes('failed');
        const isSuccess = messageText.includes('completed') || messageText.includes('Successfully');

        let statusClass = status.info;
        if (isError) {
          statusClass = status.error;
        } else if (isSuccess) {
          statusClass = status.success;
        }

        return (
          <div class={`p-4 rounded-lg ${shadows.sm} ${statusClass}`}>
            <p>{messageText}</p>
          </div>
        );
      }}
    </Show>
  );
};
