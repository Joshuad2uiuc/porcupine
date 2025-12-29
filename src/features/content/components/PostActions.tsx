import type { JSX } from 'solid-js';
import { Show } from 'solid-js';

import { Icon } from '../../../shared/components';
import { cards, buttons } from '../../../shared/styles/tailwind-patterns';

interface PostActionsProps {
  onShare?: (postId: string) => void;
  postId: string;
}

export default function PostActions(props: PostActionsProps): JSX.Element {
  return (
    <Show when={props.onShare}>
      <div class={`${cards.background} border-t ${cards.border} p-3 flex items-center justify-end`}>
        <button
          class={`${buttons.ghost} p-2 rounded-full`}
          onClick={() => props.onShare?.(props.postId)}
        >
          <Icon name="share-network" size={16} />
        </button>
      </div>
    </Show>
  );
}
