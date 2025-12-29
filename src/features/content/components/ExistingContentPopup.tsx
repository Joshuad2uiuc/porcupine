import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { utils, cards, buttons, animations } from '../../../shared/styles/tailwind-patterns';
import type { Content } from '../../../shared/types/content';

interface ExistingContentPopupProps {
  show: boolean;
  existingContent: Content | null;
  onMarkAsRead: () => void;
  onMarkAsQueued: () => void;
  onUseInForm: () => void;
  onCancel: () => void;
}

const ExistingContentPopup: Component<ExistingContentPopupProps> = (props) => {
  return (
    <Show when={props.show && props.existingContent}>
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class={`${cards.background} rounded-lg p-6 max-w-md w-full mx-4`}>
          <h3 class={`text-lg font-semibold mb-4 ${utils.textPrimary}`}>
            Content already exists!
          </h3>
          <div class="mb-4">
            <p class={`font-medium mb-2 ${utils.textPrimary}`}>
              {props.existingContent?.title}
            </p>
            <p class={`text-sm ${utils.textSecondary}`}>
              Type: {props.existingContent?.contentType}
            </p>
            <Show when={props.existingContent?.authors && props.existingContent.authors.length > 0}>
              <p class={`text-sm ${utils.textSecondary}`}>
                By: {props.existingContent?.authors.join(', ')}
              </p>
            </Show>
          </div>
          <p class={`text-sm ${utils.textSecondary} mb-6`}>
            Is this what you're looking for?
          </p>
          <div class="space-y-3">
            <div class="flex gap-3">
              <button
                type="button"
                onClick={() => props.onMarkAsRead()}
                class={`flex-1 ${buttons.primary} ${animations.colorTransition}`}
              >
                Mark as Read
              </button>
              <button
                type="button"
                onClick={() => props.onMarkAsQueued()}
                class={`flex-1 ${buttons.secondary} ${animations.colorTransition}`}
              >
                Add to Queue
              </button>
            </div>
            <div class="flex gap-3">
              <button
                type="button"
                onClick={() => props.onUseInForm()}
                class={`flex-1 ${buttons.primary} ${animations.colorTransition}`}
              >
                Use data in form
              </button>
              <button
                type="button"
                onClick={() => props.onCancel()}
                class={`flex-1 ${buttons.ghost} ${animations.colorTransition}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </Show>
  );
};

export default ExistingContentPopup;
