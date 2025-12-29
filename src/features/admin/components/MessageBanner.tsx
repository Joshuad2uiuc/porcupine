import { Show } from 'solid-js';

import { status } from '../../../shared/styles/tailwind-patterns';

interface MessageBannerProps {
  message: { type: 'success' | 'error', text: string } | null;
}

export function MessageBanner(props: MessageBannerProps) {
  return (
    <Show when={props.message}>
      <div class={`p-3 rounded-md ${
        props.message?.type === 'success' ? status.success : status.error
      }`}>
        {props.message?.text}
      </div>
    </Show>
  );
}

